import path from 'node:path';

import { SKIP, visit } from 'unist-util-visit';

const REQUIRED_COMPOSITION_FILES = new Set([
    'docs/patterns/chain-of-responsibility.md',
    'docs/patterns/command.md',
    'docs/patterns/invoker.md',
]);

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

function visibleRootChildren(section) {
    return section.children.filter(
        (node) => node.type !== 'definition' && node.type !== 'footnoteDefinition',
    );
}

function hasVisibleContent(node) {
    if (node.type === 'definition' || node.type === 'footnoteDefinition') {
        return false;
    }
    if (!Array.isArray(node.children)) {
        return true;
    }
    return node.children.some(hasVisibleContent);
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

function safelyDecode(value) {
    try {
        return { value: decodeURIComponent(value), error: null };
    } catch (error) {
        return { value, error };
    }
}

function hasExternalUrlSyntax(url) {
    return /^[A-Za-z][A-Za-z0-9+.-]*:/u.test(url) || url.startsWith('//');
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

function containsComposingGuideLink(node, root, absolutePath) {
    if (node.type === 'link'
        && resolvesToComposingGuide(root, absolutePath, node.url)) {
        return true;
    }
    return Array.isArray(node.children)
        && node.children.some(
            (child) => containsComposingGuideLink(child, root, absolutePath),
        );
}

function validateOverview(file, sections, diagnostics, addDiagnostic) {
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
    if (!preview.lang) {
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

function validateComposition(
    root,
    absolutePath,
    file,
    sections,
    diagnostics,
    addDiagnostic,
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
    if (list && list.children.some((item) => !hasVisibleContent(item))) {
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
        if (!preview.lang) {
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
        && containsComposingGuideLink(finalBlock, root, absolutePath);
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

export default function validatePatternTeaching({
    root,
    absolutePath,
    file,
    sections,
    diagnostics,
    addDiagnostic,
}) {
    validateOverview(file, sections, diagnostics, addDiagnostic);
    validateComposition(
        root,
        absolutePath,
        file,
        sections,
        diagnostics,
        addDiagnostic,
    );
}
