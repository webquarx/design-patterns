import fs from 'node:fs/promises';
import path from 'node:path';

import GithubSlugger from 'github-slugger';
import { toString } from 'mdast-util-to-string';
import remarkFrontmatter from 'remark-frontmatter';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import ts from 'typescript';
import { unified } from 'unified';
import { SKIP, visit } from 'unist-util-visit';
import {
    isMap, isScalar, LineCounter, parseDocument,
} from 'yaml';

const DEFAULT_ROOT = path.resolve(import.meta.dirname, '..');
const CANONICAL_DIRECTORIES = new Map([
    ['docs/guides', 'guide'],
    ['docs/patterns', 'pattern'],
    ['docs/reference', 'reference'],
]);
const REQUIRED_FILES = [
    'docs/guides/getting-started.md',
    'docs/guides/choosing-a-pattern.md',
    'docs/guides/composing-patterns.md',
    'docs/patterns/chain-of-responsibility.md',
    'docs/patterns/command.md',
    'docs/patterns/invoker.md',
    'docs/reference/invoker-tasks.md',
    'docs/reference/execution-strategies.md',
    'docs/reference/operation-errors.md',
];
const FRONTMATTER_KEYS = new Set(['title', 'description', 'type', 'order', 'exports']);
const REQUIRED_FRONTMATTER_KEYS = ['title', 'description', 'type', 'order'];
const REQUIRED_COMPOSITION_FILES = new Set([
    'docs/patterns/chain-of-responsibility.md',
    'docs/patterns/command.md',
    'docs/patterns/invoker.md',
]);
const TEMPLATES = {
    guide: ['Goal', 'Prerequisites', 'Workflow', 'Examples', 'Common mistakes', 'Next steps'],
    pattern: [
        'Overview',
        'When to use',
        'When not to use',
        'Quick start',
        'API',
        'Behavior',
        { optional: 'Composition' },
        { optional: 'Advanced usage' },
        'Common mistakes',
        'Related documentation',
    ],
    reference: [
        'Overview',
        'Definitions',
        'Behavior',
        'Examples',
        { optional: 'Edge cases' },
        'Related documentation',
    ],
};

const markdownParser = unified()
    .use(remarkParse)
    .use(remarkGfm, { singleTilde: false })
    .use(remarkFrontmatter, ['yaml']);

function toPosix(filePath) {
    return filePath.split(path.sep).join('/');
}

function locationOf(node, fallback = { line: 1, column: 1 }) {
    return node?.position?.start || fallback;
}

function addDiagnostic(diagnostics, file, nodeOrLocation, rule, message) {
    const location = nodeOrLocation?.line
        ? nodeOrLocation
        : locationOf(nodeOrLocation);
    diagnostics.push({
        file,
        line: location.line || 1,
        column: location.column || 1,
        rule,
        message: String(message).replace(/\s+/gu, ' ').trim(),
    });
}

function compareDiagnostics(left, right) {
    return left.file.localeCompare(right.file)
        || left.line - right.line
        || left.column - right.column
        || left.rule.localeCompare(right.rule)
        || left.message.localeCompare(right.message);
}

function parseArguments(argv, diagnostics) {
    let root = DEFAULT_ROOT;
    for (let index = 0; index < argv.length; index += 1) {
        const argument = argv[index];
        if (argument === '--root') {
            const value = argv[index + 1];
            if (!value || value.startsWith('--')) {
                addDiagnostic(diagnostics, '<cli>', { line: 1, column: 1 }, 'arguments', '--root requires a directory');
            } else {
                root = path.resolve(value);
                index += 1;
            }
        } else if (argument.startsWith('--root=')) {
            const value = argument.slice('--root='.length);
            if (value) {
                root = path.resolve(value);
            } else {
                addDiagnostic(diagnostics, '<cli>', { line: 1, column: 1 }, 'arguments', '--root requires a directory');
            }
        } else {
            addDiagnostic(diagnostics, '<cli>', { line: 1, column: 1 }, 'arguments', `unknown argument "${argument}"`);
        }
    }
    return root;
}

async function discoverMarkdown(directory) {
    let entries;
    try {
        entries = await fs.readdir(directory, { recursive: true, withFileTypes: true });
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }
        throw error;
    }
    return entries
        .filter((entry) => entry.isFile() && path.extname(entry.name).toLowerCase() === '.md')
        .map((entry) => path.join(entry.parentPath, entry.name))
        .sort((left, right) => left.localeCompare(right));
}

function yamlBlockRanges(source, tree) {
    const lines = source.split(/\r?\n/u);
    const codeLines = new Set();
    visit(tree, 'code', (node) => {
        if (node.position) {
            const { start, end } = node.position;
            const { line: startLine } = start;
            const { line: endLine } = end;
            for (let line = startLine; line <= endLine; line += 1) {
                codeLines.add(line);
            }
        }
    });
    const delimiters = lines
        .map((line, index) => (/^---[ \t]*$/u.test(line) && !codeLines.has(index + 1) ? index : -1))
        .filter((index) => index >= 0);
    const ranges = [];
    let delimiterIndex = 0;

    while (delimiterIndex < delimiters.length - 1) {
        const start = delimiters[delimiterIndex];
        let endIndex = delimiterIndex + 1;
        let found = false;
        while (endIndex < delimiters.length) {
            const end = delimiters[endIndex];
            const value = lines.slice(start + 1, end).join('\n');
            const candidate = parseDocument(value, { prettyErrors: false, uniqueKeys: false });
            const looksLikeYaml = start === 0
                || isMap(candidate.contents)
                || candidate.errors.length > 0;
            if (looksLikeYaml) {
                ranges.push({ startLine: start + 1, endLine: end + 1, value });
                delimiterIndex = endIndex + 1;
                found = true;
                break;
            }
            endIndex += 1;
        }
        if (!found) {
            delimiterIndex += 1;
        }
    }
    return ranges;
}

function yamlLocation(frontmatterNode, lineCounter, node) {
    if (!node?.range) {
        return locationOf(frontmatterNode);
    }
    const yamlPosition = lineCounter.linePos(node.range[0]);
    return {
        line: frontmatterNode.position.start.line + yamlPosition.line,
        column: yamlPosition.col,
    };
}

function yamlValue(node) {
    if (!node) {
        return null;
    }
    if (typeof node.toJSON === 'function') {
        return node.toJSON();
    }
    return node.value;
}

function parseFrontmatter(file, source, tree, diagnostics) {
    const yamlNodes = tree.children.filter((node) => node.type === 'yaml');
    const blockRanges = yamlBlockRanges(source, tree);
    if (yamlNodes.length !== 1
        || yamlNodes[0].position.start.line !== 1
        || blockRanges.length !== 1) {
        addDiagnostic(
            diagnostics,
            file,
            { line: blockRanges[1]?.startLine || blockRanges[0]?.startLine || 1, column: 1 },
            'frontmatter',
            'document must contain exactly one leading YAML frontmatter block',
        );
    }
    const frontmatterNode = yamlNodes[0];
    if (!frontmatterNode || frontmatterNode.position.start.line !== 1) {
        return {};
    }

    const lineCounter = new LineCounter();
    const yamlDocument = parseDocument(frontmatterNode.value, {
        lineCounter,
        prettyErrors: false,
        uniqueKeys: false,
    });
    yamlDocument.errors.forEach((error) => {
        const offset = Array.isArray(error.pos) ? error.pos[0] : 0;
        const yamlPosition = lineCounter.linePos(offset || 0);
        addDiagnostic(diagnostics, file, {
            line: frontmatterNode.position.start.line + yamlPosition.line,
            column: yamlPosition.col,
        }, 'frontmatter-yaml', error.message);
    });

    if (!isMap(yamlDocument.contents)) {
        addDiagnostic(diagnostics, file, frontmatterNode, 'frontmatter-yaml', 'frontmatter must be a YAML mapping');
        return {};
    }

    const values = {};
    const seen = new Map();
    yamlDocument.contents.items.forEach((pair) => {
        const key = isScalar(pair.key) && typeof pair.key.value === 'string'
            ? pair.key.value
            : null;
        const pairLocation = yamlLocation(frontmatterNode, lineCounter, pair.key);
        if (!key) {
            addDiagnostic(diagnostics, file, pairLocation, 'frontmatter-key', 'frontmatter keys must be non-empty strings');
            return;
        }
        if (seen.has(key)) {
            addDiagnostic(diagnostics, file, pairLocation, 'frontmatter-key', `duplicate frontmatter key "${key}"`);
            return;
        }
        seen.set(key, pairLocation);
        values[key] = {
            value: yamlValue(pair.value),
            location: yamlLocation(frontmatterNode, lineCounter, pair.value || pair.key),
        };
        if (!FRONTMATTER_KEYS.has(key)) {
            addDiagnostic(diagnostics, file, pairLocation, 'frontmatter-key', `unknown frontmatter key "${key}"`);
        }
    });

    REQUIRED_FRONTMATTER_KEYS.forEach((key) => {
        if (!seen.has(key)) {
            addDiagnostic(diagnostics, file, frontmatterNode, 'frontmatter-key', `missing required frontmatter key "${key}"`);
        }
    });
    validateFrontmatterValues(file, values, diagnostics);
    return Object.fromEntries(Object.entries(values).map(([key, entry]) => [key, entry.value]));
}

function validateFrontmatterValues(file, values, diagnostics) {
    ['title', 'description', 'type'].forEach((key) => {
        if (values[key] && (typeof values[key].value !== 'string' || values[key].value.trim() === '')) {
            addDiagnostic(diagnostics, file, values[key].location, 'frontmatter-value', `"${key}" must be a non-empty string`);
        }
    });
    if (values.order && (!Number.isInteger(values.order.value) || values.order.value <= 0)) {
        addDiagnostic(diagnostics, file, values.order.location, 'frontmatter-value', '"order" must be a positive integer');
    }
    if (values.exports) {
        const exportsValue = values.exports.value;
        const validItems = Array.isArray(exportsValue)
            && exportsValue.length > 0
            && exportsValue.every((name) => typeof name === 'string' && name.trim() !== '');
        if (!validItems || new Set(exportsValue).size !== exportsValue.length) {
            addDiagnostic(
                diagnostics,
                file,
                values.exports.location,
                'frontmatter-value',
                '"exports" must be a non-empty array of unique non-empty strings',
            );
        }
    }
}

function validSectionSequences(type) {
    const template = TEMPLATES[type];
    if (!template) {
        return [];
    }
    return template.reduce((sequences, section) => {
        if (typeof section === 'string') {
            return sequences.map((sequence) => [...sequence, section]);
        }
        return [
            ...sequences,
            ...sequences.map((sequence) => [...sequence, section.optional]),
        ];
    }, [[]]);
}

function extractRootSections(tree) {
    const sections = [];
    tree.children.forEach((node, index) => {
        if (node.type !== 'heading' || node.depth !== 2) {
            return;
        }
        const nextSectionIndex = tree.children.findIndex(
            (candidate, candidateIndex) => candidateIndex > index
                && candidate.type === 'heading'
                && candidate.depth === 2,
        );
        sections.push({
            node,
            text: toString(node).trim(),
            children: tree.children.slice(
                index + 1,
                nextSectionIndex >= 0 ? nextSectionIndex : tree.children.length,
            ),
        });
    });
    return sections;
}

function visibleCodeNodes(section) {
    const codeNodes = [];
    section.children.forEach((child) => {
        visit(child, (node) => {
            if (node.type === 'footnoteDefinition') {
                return SKIP;
            }
            if (node.type === 'code') {
                codeNodes.push(node);
            }
            return undefined;
        });
    });
    return codeNodes;
}

function isFencedCode(source, node) {
    if (!node.position) {
        return false;
    }
    return /^(?:`{3,}|~{3,})/u.test(source.slice(node.position.start.offset));
}

function validatePatternOverview(file, source, sections, diagnostics) {
    const overview = sections.find(({ text }) => text === 'Overview');
    if (!overview) {
        return;
    }
    const codeNodes = visibleCodeNodes(overview);
    if (codeNodes.length !== 1) {
        addDiagnostic(
            diagnostics,
            file,
            codeNodes[1] || overview.node,
            'pattern-overview',
            'Overview must contain exactly one visible code preview',
        );
        return;
    }

    const [preview] = codeNodes;
    if (!isFencedCode(source, preview) || !preview.lang) {
        addDiagnostic(
            diagnostics,
            file,
            preview,
            'pattern-overview',
            'Overview preview must be fenced and language-tagged',
        );
    }
    const nonblankLines = preview.value
        .split(/\r?\n/u)
        .filter((line) => line.trim() !== '')
        .length;
    if (nonblankLines > 12) {
        addDiagnostic(
            diagnostics,
            file,
            preview,
            'pattern-overview',
            'Overview preview must contain at most 12 nonblank code lines',
        );
    }
}

function visibleRootChildren(section) {
    return section.children.filter(
        (node) => node.type !== 'definition' && node.type !== 'footnoteDefinition',
    );
}

function hasNestedList(list) {
    let found = false;
    list.children.forEach((item) => {
        visit(item, 'list', () => {
            found = true;
            return SKIP;
        });
    });
    return found;
}

function resolvesToComposingGuide(root, absolutePath, url) {
    if (typeof url !== 'string'
        || url.includes('?')
        || url.includes('#')
        || hasExternalUrlSyntax(url)) {
        return false;
    }
    const decoded = safelyDecode(url);
    if (decoded.error || path.isAbsolute(decoded.value)) {
        return false;
    }
    return path.resolve(path.dirname(absolutePath), decoded.value)
        === path.resolve(root, 'docs/guides/composing-patterns.md');
}

function validatePatternComposition(
    root,
    absolutePath,
    file,
    source,
    sections,
    diagnostics,
) {
    const composition = sections.find(({ text }) => text === 'Composition');
    if (!composition) {
        if (REQUIRED_COMPOSITION_FILES.has(file)) {
            const behavior = sections.find(({ text }) => text === 'Behavior');
            addDiagnostic(
                diagnostics,
                file,
                behavior?.node || { line: 1, column: 1 },
                'pattern-composition',
                'Composition is required for this initial Pattern page',
            );
        }
        return;
    }

    const directLists = composition.children.filter(({ type }) => type === 'list');
    const [list] = directLists;
    if (directLists.length !== 1 || list.ordered) {
        addDiagnostic(
            diagnostics,
            file,
            directLists[1] || list || composition.node,
            'pattern-composition',
            'Composition must contain exactly one direct-root unordered list',
        );
    }
    if (list && (list.children.length < 1 || list.children.length > 3)) {
        addDiagnostic(
            diagnostics,
            file,
            list,
            'pattern-composition',
            'Composition list must contain one to three top-level items',
        );
    }
    if (list && list.children.some((item) => item.children.length === 0)) {
        addDiagnostic(
            diagnostics,
            file,
            list,
            'pattern-composition',
            'Composition list items must not be empty',
        );
    }
    if (list && hasNestedList(list)) {
        addDiagnostic(
            diagnostics,
            file,
            list,
            'pattern-composition',
            'Composition list must be flat without nested child lists',
        );
    }

    const codeNodes = visibleCodeNodes(composition);
    if (codeNodes.length !== 1) {
        addDiagnostic(
            diagnostics,
            file,
            codeNodes[1] || composition.node,
            'pattern-composition',
            'Composition must contain exactly one visible code preview',
        );
    } else {
        const [preview] = codeNodes;
        if (!isFencedCode(source, preview) || !preview.lang) {
            addDiagnostic(
                diagnostics,
                file,
                preview,
                'pattern-composition',
                'Composition preview must be fenced and language-tagged',
            );
        }
        if (list?.position && preview.position
            && preview.position.start.offset <= list.position.end.offset) {
            addDiagnostic(
                diagnostics,
                file,
                preview,
                'pattern-composition',
                'Composition preview must appear after the list',
            );
        }
    }

    const visibleChildren = visibleRootChildren(composition);
    const finalBlock = visibleChildren.at(-1);
    const hasGuideLink = finalBlock?.type === 'paragraph'
        && finalBlock.children.some(
            (node) => node.type === 'link'
                && resolvesToComposingGuide(root, absolutePath, node.url),
        );
    if (!hasGuideLink) {
        addDiagnostic(
            diagnostics,
            file,
            finalBlock || composition.node,
            'pattern-composition',
            'Composition final visible block must be a paragraph with a direct composing-guide link',
        );
    }
}

function validateHeadings(file, tree, sections, metadata, expectedType, diagnostics) {
    const headings = [];
    visit(tree, (node) => {
        if (node.type === 'footnoteDefinition') {
            return SKIP;
        }
        if (node.type === 'heading') {
            headings.push({ node, text: toString(node).trim() });
        }
        return undefined;
    });
    const h1s = headings.filter(({ node }) => node.depth === 1);
    if (h1s.length !== 1) {
        addDiagnostic(diagnostics, file, h1s[1]?.node || h1s[0]?.node || tree, 'h1', 'document must contain exactly one H1');
    } else if (typeof metadata.title === 'string' && h1s[0].text !== metadata.title.trim()) {
        addDiagnostic(diagnostics, file, h1s[0].node, 'h1', 'H1 must equal the trimmed frontmatter title');
    }

    const template = TEMPLATES[expectedType];
    if (template) {
        const h2s = expectedType === 'pattern'
            ? sections
            : headings.filter(({ node }) => node.depth === 2);
        const actual = h2s.map(({ text }) => text);
        const allowed = new Set(template.map((section) => (
            typeof section === 'string' ? section : section.optional
        )));
        const required = template.filter((section) => typeof section === 'string');
        const duplicates = new Set();
        const seen = new Set();
        h2s.forEach(({ node, text }) => {
            if (!allowed.has(text)) {
                addDiagnostic(diagnostics, file, node, 'sections', `unknown H2 section "${text}"`);
            }
            if (seen.has(text) && !duplicates.has(text)) {
                duplicates.add(text);
                addDiagnostic(diagnostics, file, node, 'sections', `duplicate H2 section "${text}"`);
            }
            seen.add(text);
        });
        required.forEach((section) => {
            if (!seen.has(section)) {
                addDiagnostic(diagnostics, file, { line: 1, column: 1 }, 'sections', `missing required H2 section "${section}"`);
            }
        });
        const matchesSequence = validSectionSequences(expectedType)
            .some((sequence) => sequence.length === actual.length
                && sequence.every((section, index) => section === actual[index]));
        if (!matchesSequence) {
            addDiagnostic(diagnostics, file, h2s[0]?.node || tree, 'sections', `H2 sections do not follow the ${expectedType} template order`);
        }
    }
    return headings;
}

function validatePortability(file, source, tree, diagnostics) {
    const lines = source.split('\n');
    const codeRanges = [];
    visit(tree, (node) => {
        if ((node.type === 'code' || node.type === 'inlineCode') && node.position) {
            codeRanges.push([
                node.position.start.offset,
                node.position.end.offset,
            ]);
        }
        if (node.type === 'code' && node.position) {
            const lineEnd = source.indexOf('\n', node.position.start.offset);
            const opening = source.slice(
                node.position.start.offset,
                lineEnd >= 0 ? lineEnd : source.length,
            );
            if (/^(?:`{3,}|~{3,})/u.test(opening) && !node.lang) {
                addDiagnostic(
                    diagnostics,
                    file,
                    node,
                    'code-fence',
                    'fenced code blocks require a language identifier',
                );
            }
        }
        if (node.type === 'html') {
            addDiagnostic(
                diagnostics,
                file,
                node,
                'portability',
                'raw HTML is not allowed in canonical documentation',
            );
        }
    });

    let offset = 0;
    let codeRangeIndex = 0;
    lines.forEach((line, index) => {
        const match = line.match(/\S/u);
        const column = match ? match.index + 1 : 1;
        const contentOffset = offset + column - 1;
        while (codeRanges[codeRangeIndex]?.[1] <= contentOffset) {
            codeRangeIndex += 1;
        }
        const activeCodeRange = codeRanges[codeRangeIndex];
        const insideCode = activeCodeRange
            && contentOffset >= activeCodeRange[0]
            && contentOffset < activeCodeRange[1];
        if (!insideCode && (/^\s*::(?:[A-Za-z][\w-]*)?(?:\s|$|\[|\{)/u.test(line)
            || /^\s*:[A-Za-z][\w-]*(?:\[[^\]]*\]|\{[^}]*\})/u.test(line))) {
            addDiagnostic(
                diagnostics,
                file,
                { line: index + 1, column },
                'portability',
                'MDC directive syntax is not allowed in canonical documentation',
            );
        }
        offset += line.length + 1;
    });
}

function extractLinks(tree) {
    const definitions = new Map();
    const referencedFootnotes = new Set();
    const links = [];
    visit(tree, 'definition', (node) => {
        const identifier = node.identifier.toLowerCase();
        if (!definitions.has(identifier)) {
            definitions.set(identifier, node.url);
        }
    });
    visit(tree, 'footnoteReference', (node) => {
        referencedFootnotes.add(node.identifier.toLowerCase());
    });
    visit(tree, (node) => {
        if (node.type === 'footnoteDefinition'
            && !referencedFootnotes.has(node.identifier.toLowerCase())) {
            return SKIP;
        }
        if (node.type === 'link') {
            links.push({ node, url: node.url });
        } else if (node.type === 'linkReference') {
            const url = definitions.get(node.identifier.toLowerCase());
            links.push({ node, url: url || null });
        }
        return undefined;
    });
    return links;
}

function buildAnchors(headings) {
    const slugger = new GithubSlugger();
    return new Set(headings.map(({ text }) => slugger.slug(text)));
}

async function indexPage(root, absolutePath, diagnostics) {
    const file = toPosix(path.relative(root, absolutePath));
    let source;
    try {
        source = await fs.readFile(absolutePath, 'utf8');
    } catch (error) {
        addDiagnostic(diagnostics, file, { line: 1, column: 1 }, 'read', error.message);
        return null;
    }
    const tree = markdownParser.parse(source);
    const metadata = parseFrontmatter(file, source, tree, diagnostics);
    const directory = [...CANONICAL_DIRECTORIES.keys()]
        .find((candidate) => file === candidate || file.startsWith(`${candidate}/`));
    const expectedType = CANONICAL_DIRECTORIES.get(directory);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*\.md$/u.test(path.basename(file))) {
        addDiagnostic(diagnostics, file, { line: 1, column: 1 }, 'filename', 'canonical filenames must use lowercase kebab-case and end in .md');
    }
    if (typeof metadata.type === 'string' && metadata.type !== expectedType) {
        addDiagnostic(diagnostics, file, { line: 1, column: 1 }, 'document-type', `type must be "${expectedType}" for ${directory}`);
    }
    const sections = extractRootSections(tree);
    const headings = validateHeadings(
        file,
        tree,
        sections,
        metadata,
        expectedType,
        diagnostics,
    );
    if (expectedType === 'pattern') {
        validatePatternOverview(file, source, sections, diagnostics);
        validatePatternComposition(
            root,
            absolutePath,
            file,
            source,
            sections,
            diagnostics,
        );
    }
    validatePortability(file, source, tree, diagnostics);
    return {
        absolutePath,
        file,
        directory,
        expectedType,
        metadata,
        anchors: buildAnchors(headings),
        links: extractLinks(tree),
        edges: new Set(),
    };
}

function hasExternalUrlSyntax(url) {
    return /^[A-Za-z][A-Za-z0-9+.-]*:/u.test(url) || url.startsWith('//');
}

function isAllowedExternalUrl(url) {
    if (!url.startsWith('https://')) {
        return false;
    }
    try {
        return new URL(url).protocol === 'https:';
    } catch {
        return false;
    }
}

function isDocumentationAlias(url) {
    return /^(?:\/docs(?:\/|$)|~\/docs(?:\/|$)|@\/docs(?:\/|$))/u.test(url);
}

function safelyDecode(value) {
    try {
        return { value: decodeURIComponent(value), error: null };
    } catch (error) {
        return { value, error };
    }
}

function isOutsideRoot(root, absoluteTarget) {
    const relative = path.relative(root, absoluteTarget);
    return relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative);
}

function validateFragment(sourcePage, targetPage, fragment, linkNode, diagnostics) {
    if (!fragment) {
        return;
    }
    const decoded = safelyDecode(fragment);
    if (decoded.error || !targetPage.anchors.has(decoded.value)) {
        addDiagnostic(
            diagnostics,
            sourcePage.file,
            linkNode,
            'link-fragment',
            `fragment "#${fragment}" does not match a heading in ${targetPage.file}`,
        );
    }
}

function resolveCanonicalLinks(root, pages, pagesByFile, githubRepository, diagnostics) {
    pages.forEach((page) => {
        page.links.forEach(({ node, url }) => {
            if (typeof url !== 'string') {
                addDiagnostic(diagnostics, page.file, node, 'link', 'link reference has no matching definition');
                return;
            }
            if (isDocumentationAlias(url)) {
                addDiagnostic(diagnostics, page.file, node, 'portability', `documentation link "${url}" must use a portable relative path`);
                return;
            }
            const githubTarget = githubMainTarget(url, githubRepository);
            if (githubTarget && [...CANONICAL_DIRECTORIES.keys()]
                .some((directory) => githubTarget.startsWith(`${directory}/`))) {
                addDiagnostic(diagnostics, page.file, node, 'portability', `canonical link "${url}" must use a repository-relative .md path`);
                return;
            }
            if (hasExternalUrlSyntax(url)) {
                if (!isAllowedExternalUrl(url)) {
                    addDiagnostic(diagnostics, page.file, node, 'link', `external link "${url}" must be an absolute https:// URL`);
                }
                return;
            }
            const hashIndex = url.indexOf('#');
            const rawPath = hashIndex >= 0 ? url.slice(0, hashIndex) : url;
            const fragment = hashIndex >= 0 ? url.slice(hashIndex + 1) : '';
            if (!rawPath) {
                validateFragment(page, page, fragment, node, diagnostics);
                return;
            }
            const pathWithoutQuery = rawPath.split('?')[0];
            const decodedPath = safelyDecode(pathWithoutQuery);
            if (decodedPath.error
                || path.isAbsolute(decodedPath.value)
                || path.extname(decodedPath.value) !== '.md') {
                addDiagnostic(diagnostics, page.file, node, 'link', `internal link "${url}" must target a relative .md file`);
                return;
            }
            const absoluteTarget = path.resolve(path.dirname(page.absolutePath), decodedPath.value);
            if (isOutsideRoot(root, absoluteTarget)) {
                addDiagnostic(diagnostics, page.file, node, 'link', `internal link "${url}" escapes the repository root`);
                return;
            }
            const targetFile = toPosix(path.relative(root, absoluteTarget));
            const targetPage = pagesByFile.get(targetFile);
            if (!targetPage && targetFile !== 'README.md') {
                addDiagnostic(diagnostics, page.file, node, 'link', `internal link target "${targetFile}" was not found with exact case`);
                return;
            }
            if (targetPage) {
                page.edges.add(targetPage.file);
                validateFragment(page, targetPage, fragment, node, diagnostics);
            }
        });
    });
}

function parseGithubRepository(packageJson) {
    const repository = typeof packageJson.repository === 'string'
        ? packageJson.repository
        : packageJson.repository?.url;
    if (typeof repository !== 'string') {
        return null;
    }
    const match = repository.match(/github\.com[/:]([^/]+)\/([^/#]+?)(?:\.git)?$/u);
    return match ? { owner: match[1], repository: match[2] } : null;
}

function githubMainTarget(url, githubRepository) {
    if (!githubRepository || !url.startsWith('https://')) {
        return null;
    }
    let parsed;
    try {
        parsed = new URL(url);
    } catch {
        return null;
    }
    if (parsed.hostname !== 'github.com') {
        return null;
    }
    const prefix = `/${githubRepository.owner}/${githubRepository.repository}/blob/main/`;
    if (!parsed.pathname.startsWith(prefix)) {
        return null;
    }
    const decoded = safelyDecode(parsed.pathname.slice(prefix.length));
    return decoded.error ? null : decoded.value;
}

async function readReadmeGraph(root, pagesByFile, diagnostics) {
    const readmePath = path.join(root, 'README.md');
    let source;
    let packageJson;
    try {
        [source, packageJson] = await Promise.all([
            fs.readFile(readmePath, 'utf8'),
            fs.readFile(path.join(root, 'package.json'), 'utf8').then(JSON.parse),
        ]);
    } catch (error) {
        addDiagnostic(diagnostics, 'README.md', { line: 1, column: 1 }, 'readme-links', `README graph root could not be read: ${error.message}`);
        return { directTargets: new Set(), githubRepository: null };
    }
    const tree = markdownParser.parse(source);
    const githubRepository = parseGithubRepository(packageJson);
    const directTargets = new Set();
    extractLinks(tree).forEach(({ url }) => {
        if (typeof url !== 'string') {
            return;
        }
        const target = githubMainTarget(url, githubRepository);
        if (target && pagesByFile.has(target)) {
            directTargets.add(target);
        }
    });
    const primaryFiles = [...pagesByFile.values()]
        .filter((page) => page.expectedType === 'guide' || page.expectedType === 'pattern')
        .map((page) => page.file);
    primaryFiles.forEach((file) => {
        if (!directTargets.has(file)) {
            addDiagnostic(diagnostics, 'README.md', { line: 1, column: 1 }, 'readme-links', `README must directly link ${file} with its same-repository GitHub main URL`);
        }
    });
    return { directTargets, githubRepository };
}

function validateGraph(pages, pagesByFile, readmeTargets, diagnostics) {
    const referencePages = pages.filter((page) => page.expectedType === 'reference');
    const incomingFromPrimary = new Map(
        referencePages.map((page) => [page.file, new Set()]),
    );
    pages.forEach((page) => {
        if (page.expectedType === 'guide' || page.expectedType === 'pattern') {
            page.edges.forEach((target) => {
                if (target.startsWith('docs/reference/')) {
                    if (!incomingFromPrimary.has(target)) {
                        incomingFromPrimary.set(target, new Set());
                    }
                    incomingFromPrimary.get(target).add(page.file);
                }
            });
        }
    });
    referencePages.forEach((page) => {
        if ((incomingFromPrimary.get(page.file)?.size || 0) === 0) {
            addDiagnostic(diagnostics, page.file, { line: 1, column: 1 }, 'reference-inbound', 'reference page requires a direct inbound link from a guide or pattern');
        }
    });

    const reachable = new Set();
    const queue = [...readmeTargets];
    while (queue.length > 0) {
        const file = queue.shift();
        if (!reachable.has(file)) {
            reachable.add(file);
            pagesByFile.get(file)?.edges.forEach((target) => queue.push(target));
        }
    }
    pages.forEach((page) => {
        if (!reachable.has(page.file)) {
            addDiagnostic(
                diagnostics,
                page.file,
                { line: 1, column: 1 },
                'reachability',
                'canonical page is not reachable from README',
            );
        }
    });
}

function validateOrders(pages, diagnostics) {
    const orders = new Map();
    pages.forEach((page) => {
        if (!Number.isInteger(page.metadata.order) || page.metadata.order <= 0) {
            return;
        }
        const key = `${page.directory}:${page.metadata.order}`;
        const previous = orders.get(key);
        if (previous) {
            addDiagnostic(diagnostics, page.file, { line: 1, column: 1 }, 'order', `order ${page.metadata.order} duplicates ${previous} in ${page.directory}`);
        } else {
            orders.set(key, page.file);
        }
    });
}

function publicExports(root, diagnostics) {
    const entryPath = path.join(root, 'src', 'index.ts');
    const program = ts.createProgram([entryPath], {
        module: ts.ModuleKind.ESNext,
        moduleResolution: ts.ModuleResolutionKind.NodeJs,
        noEmit: true,
        skipLibCheck: true,
        target: ts.ScriptTarget.ESNext,
    });
    const sourceFile = program.getSourceFile(entryPath);
    const moduleSymbol = sourceFile && program.getTypeChecker().getSymbolAtLocation(sourceFile);
    if (!sourceFile || !moduleSymbol) {
        addDiagnostic(diagnostics, 'src/index.ts', { line: 1, column: 1 }, 'exports', 'could not derive public exports from src/index.ts');
        return new Set();
    }
    const exportSymbols = program.getTypeChecker().getExportsOfModule(moduleSymbol);
    return new Set(exportSymbols.map((symbol) => symbol.name));
}

function validateExports(root, pages, diagnostics) {
    const availableExports = publicExports(root, diagnostics);
    pages.forEach((page) => {
        if (!Array.isArray(page.metadata.exports)) {
            return;
        }
        page.metadata.exports.forEach((name) => {
            if (typeof name === 'string' && name.trim() && !availableExports.has(name)) {
                addDiagnostic(
                    diagnostics,
                    page.file,
                    { line: 1, column: 1 },
                    'exports',
                    `public export "${name}" was not found in src/index.ts`,
                );
            }
        });
    });
}

async function validate(root, diagnostics) {
    const canonicalFiles = [];
    for (const directory of CANONICAL_DIRECTORIES.keys()) {
        canonicalFiles.push(...await discoverMarkdown(path.join(root, directory)));
    }
    const discoveredRelative = new Set(
        canonicalFiles.map((file) => toPosix(path.relative(root, file))),
    );
    REQUIRED_FILES.forEach((file) => {
        if (!discoveredRelative.has(file)) {
            addDiagnostic(
                diagnostics,
                file,
                { line: 1, column: 1 },
                'required-file',
                'required initial canonical page is missing',
            );
        }
    });

    const indexed = await Promise.all(
        canonicalFiles.map((file) => indexPage(root, file, diagnostics)),
    );
    const pages = indexed.filter(Boolean);
    validateOrders(pages, diagnostics);
    const pagesByFile = new Map(pages.map((page) => [page.file, page]));
    const { directTargets, githubRepository } = await readReadmeGraph(
        root,
        pagesByFile,
        diagnostics,
    );
    resolveCanonicalLinks(root, pages, pagesByFile, githubRepository, diagnostics);
    validateGraph(pages, pagesByFile, directTargets, diagnostics);
    validateExports(root, pages, diagnostics);
}

async function main() {
    const diagnostics = [];
    const root = parseArguments(process.argv.slice(2), diagnostics);
    if (!diagnostics.some(({ rule }) => rule === 'arguments')) {
        try {
            await validate(root, diagnostics);
        } catch (error) {
            addDiagnostic(diagnostics, '<cli>', { line: 1, column: 1 }, 'internal', error.stack || error.message);
        }
    }
    diagnostics.sort(compareDiagnostics);
    if (diagnostics.length > 0) {
        process.stderr.write(`${diagnostics
            .map((diagnostic) => {
                const {
                    file, line, column, rule, message,
                } = diagnostic;
                return `${file}:${line}:${column} [${rule}] ${message}`;
            })
            .join('\n')}\n`);
        process.exitCode = 1;
    }
}

await main();
