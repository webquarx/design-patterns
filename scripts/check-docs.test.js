const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const CLI_PATH = path.join(__dirname, 'check-docs.mjs');
const FIXTURE_PATH = path.join(__dirname, 'fixtures', 'docs-check', 'valid');
const COMPOSITION_LIST = '- Combine Command with Chain of Responsibility for guarded workflow steps.';
const COMPOSITION_PREVIEW = [
    '```ts',
    'const command = useCommand(() => \'accepted\');',
    'const chain = useChain([command]);',
    '```',
].join('\n');
const COMPOSITION_GUIDE_LINK = 'Read [Composing patterns](../guides/composing-patterns.md).';

function compositionContent(
    list = COMPOSITION_LIST,
    preview = COMPOSITION_PREVIEW,
    finalBlock = COMPOSITION_GUIDE_LINK,
) {
    return [list, preview, finalBlock].filter(Boolean).join('\n\n');
}

function createFixture() {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-check-'));
    fs.cpSync(FIXTURE_PATH, root, { recursive: true });
    return root;
}

function runValidator(root, options = {}) {
    const args = options.withoutRoot ? [] : ['--root', root];
    return spawnSync(process.execPath, [CLI_PATH, ...args], {
        cwd: options.cwd || root,
        encoding: 'utf8',
    });
}

function outputOf(result) {
    return `${result.stdout}${result.stderr}`;
}

function write(root, relativePath, content) {
    fs.writeFileSync(path.join(root, relativePath), content);
}

function read(root, relativePath) {
    return fs.readFileSync(path.join(root, relativePath), 'utf8');
}

function replace(root, relativePath, before, after) {
    const content = read(root, relativePath);
    if (before instanceof RegExp) {
        expect(content).toMatch(before);
    } else {
        expect(content).toContain(before);
    }
    write(root, relativePath, content.replace(before, after));
}

function replaceSectionContent(root, relativePath, heading, content) {
    const source = read(root, relativePath);
    const marker = `## ${heading}\n\n`;
    const start = source.indexOf(marker);
    expect(start).toBeGreaterThanOrEqual(0);
    const contentStart = start + marker.length;
    const nextHeading = source.indexOf('\n## ', contentStart);
    expect(nextHeading).toBeGreaterThanOrEqual(0);
    write(
        root,
        relativePath,
        `${source.slice(0, contentStart)}${content.trim()}\n${source.slice(nextHeading)}`,
    );
}

function removeSection(root, relativePath, heading) {
    const source = read(root, relativePath);
    const marker = `## ${heading}\n\n`;
    const start = source.indexOf(marker);
    expect(start).toBeGreaterThanOrEqual(0);
    const nextHeading = source.indexOf('\n## ', start + marker.length);
    expect(nextHeading).toBeGreaterThanOrEqual(0);
    write(root, relativePath, `${source.slice(0, start)}${source.slice(nextHeading + 1)}`);
}

function hashTree(root) {
    const hash = crypto.createHash('sha256');
    const visitDirectory = (directory) => {
        fs.readdirSync(directory, { withFileTypes: true })
            .sort((left, right) => left.name.localeCompare(right.name))
            .forEach((entry) => {
                const absolutePath = path.join(directory, entry.name);
                const relativePath = path.relative(root, absolutePath);
                hash.update(relativePath);
                if (entry.isDirectory()) {
                    visitDirectory(absolutePath);
                } else {
                    hash.update(fs.readFileSync(absolutePath));
                }
            });
    };
    visitDirectory(root);
    return hash.digest('hex');
}

function parseDiagnostic(line) {
    const match = line.match(/^(.*):(\d+):(\d+) \[([^\]]+)\] (.*)$/u);
    expect(match).not.toBeNull();
    return {
        line,
        file: match[1],
        lineNumber: Number(match[2]),
        column: Number(match[3]),
        rule: match[4],
        message: match[5],
    };
}

function compareParsedDiagnostics(left, right) {
    return left.file.localeCompare(right.file)
        || left.lineNumber - right.lineNumber
        || left.column - right.column
        || left.rule.localeCompare(right.rule)
        || left.message.localeCompare(right.message);
}

describe('documentation validator', () => {
    const roots = [];

    afterEach(() => {
        roots.splice(0).forEach((root) => fs.rmSync(root, { recursive: true, force: true }));
    });

    test('accepts a complete valid tree without modifying it', () => {
        const root = createFixture();
        roots.push(root);
        const before = hashTree(root);

        const result = runValidator(root);

        expect(result.status).toBe(0);
        expect(outputOf(result)).toBe('');
        expect(hashTree(root)).toBe(before);
    });

    test('uses the repository root by default, independent of the caller working directory', () => {
        const emptyWorkingDirectory = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-check-cwd-'));
        roots.push(emptyWorkingDirectory);

        const result = runValidator(emptyWorkingDirectory, {
            cwd: emptyWorkingDirectory,
            withoutRoot: true,
        });

        expect(result.status).toBe(0);
        expect(outputOf(result)).toBe('');
    });

    test.each([
        ['missing', (root) => replace(root, 'docs/guides/getting-started.md', /^---[\s\S]*?---\n\n/, '')],
        ['non-leading', (root) => replace(root, 'docs/guides/getting-started.md', '---\n', 'Intro first.\n\n---\n')],
        ['multiple', (root) => write(root, 'docs/guides/getting-started.md', `${read(root, 'docs/guides/getting-started.md')}\n---\nextra: block\n---\n`)],
    ])('rejects %s frontmatter', (name, mutate) => {
        const root = createFixture();
        roots.push(root);
        mutate(root);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[frontmatter]');
    });

    test.each([
        ['malformed YAML', 'title: Getting started', 'title: [', '[frontmatter-yaml]'],
        ['duplicate YAML keys', 'title: Getting started', 'title: Getting started\ntitle: Duplicate', '[frontmatter-key]'],
        ['a missing field', 'description: Start using the fixture package.\n', '', '[frontmatter-key]'],
        ['an unknown field', 'description: Start using the fixture package.', 'description: Start using the fixture package.\nowner: docs', '[frontmatter-key]'],
        ['the wrong scalar type', 'description: Start using the fixture package.', 'description: []', '[frontmatter-value]'],
        ['an empty required value', 'description: Start using the fixture package.', 'description: ""', '[frontmatter-value]'],
        ['a directory/type mismatch', 'type: guide', 'type: pattern', '[document-type]'],
    ])('rejects %s', (name, before, after, rule) => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/guides/getting-started.md', before, after);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain(rule);
    });

    test('reports section errors independently from an invalid type', () => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/guides/getting-started.md', 'type: guide', 'type: invalid');
        replace(root, 'docs/guides/getting-started.md', '## Goal', '## Unknown');

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[document-type]');
        expect(outputOf(result)).toContain('[sections]');
    });

    test.each(['0', '-1', '1.5', 'one'])('rejects invalid order %s', (order) => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/guides/getting-started.md', 'order: 1', `order: ${order}`);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[frontmatter-value]');
    });

    test('allows the same order in different directories but rejects it within one directory', () => {
        const root = createFixture();
        roots.push(root);
        const validResult = runValidator(root);
        replace(root, 'docs/patterns/chain-of-responsibility.md', 'order: 1', 'order: 2');

        const invalidResult = runValidator(root);

        expect(validResult.status).toBe(0);
        expect(invalidResult.status).toBe(1);
        expect(outputOf(invalidResult)).toContain('[order]');
    });

    test.each([
        ['a scalar exports value', 'exports: [useCommand]', 'exports: useCommand'],
        ['an empty exports entry', 'exports: [useCommand]', 'exports: [useCommand, ""]'],
        ['an empty exports array', 'exports: [useCommand]', 'exports: []'],
        ['a duplicate exports entry', 'exports: [useCommand]', 'exports: [useCommand, useCommand]'],
    ])('rejects %s', (name, before, after) => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/patterns/command.md', before, after);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[frontmatter-value]');
    });

    test('requires every initial canonical page while allowing additional valid pages', () => {
        const root = createFixture();
        roots.push(root);
        fs.unlinkSync(path.join(root, 'docs/reference/operation-errors.md'));
        const missingResult = runValidator(root);
        fs.cpSync(
            path.join(root, 'docs/guides/getting-started.md'),
            path.join(root, 'docs/guides/additional-guide.md'),
        );
        replace(root, 'docs/guides/additional-guide.md', 'title: Getting started', 'title: Additional guide');
        replace(root, 'docs/guides/additional-guide.md', '# Getting started', '# Additional guide');
        replace(root, 'docs/guides/additional-guide.md', 'order: 1', 'order: 4');
        replace(root, 'README.md', '- [Getting started]', '- [Additional guide](https://github.com/example/docs-check/blob/main/docs/guides/additional-guide.md)\n- [Getting started]');

        const additionalResult = runValidator(root);

        expect(missingResult.status).toBe(1);
        expect(outputOf(missingResult)).toContain('docs/reference/operation-errors.md:1:1 [required-file]');
        expect(additionalResult.status).toBe(1);
        expect(outputOf(additionalResult)).toContain('docs/reference/operation-errors.md:1:1 [required-file]');
        fs.cpSync(
            path.join(FIXTURE_PATH, 'docs/reference/operation-errors.md'),
            path.join(root, 'docs/reference/operation-errors.md'),
        );
        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        'Getting-started.md',
        'getting_started.md',
        'getting-started.MD',
    ])('rejects canonical filename %s outside lowercase kebab-case', (filename) => {
        const root = createFixture();
        roots.push(root);
        fs.renameSync(
            path.join(root, 'docs/guides/getting-started.md'),
            path.join(root, `docs/guides/${filename}`),
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain(
            `docs/guides/${filename}:1:1 [filename]`,
        );
    });

    test.each([
        ['a missing H2', '## Prerequisites\n\nInstall the package.\n\n', ''],
        ['a duplicate H2', '## Goal\n', '## Goal\n\nRepeated.\n\n## Goal\n'],
        ['an unknown H2', '## Goal\n', '## Unknown\n'],
        ['reordered H2 sections', '## Goal\n\nCreate a small workflow.\n\n## Prerequisites', '## Prerequisites\n\nInstall the package.\n\n## Goal'],
    ])('rejects %s', (name, before, after) => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/guides/getting-started.md', before, after);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[sections]');
    });

    test('accepts optional sections only in their declared slots', () => {
        const root = createFixture();
        roots.push(root);
        const validResult = runValidator(root);
        replace(
            root,
            'docs/patterns/command.md',
            '## Advanced usage\n\nAdd guards where needed.\n\n## Common mistakes',
            '## Common mistakes\n\nAvoid mistakes.\n\n## Advanced usage',
        );

        const invalidResult = runValidator(root);

        expect(validResult.status).toBe(0);
        expect(invalidResult.status).toBe(1);
        expect(outputOf(invalidResult)).toContain('[sections]');
    });

    test('rejects a misplaced optional Reference section', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/reference/invoker-tasks.md',
            '## Edge cases\n\nCanceled tasks retain their result.\n\n## Related documentation',
            '## Related documentation\n\nSee the related page.\n\n## Edge cases',
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[sections]');
    });

    test.each([
        ['multiple H1 headings', '# Getting started', '# Getting started\n\n# Extra'],
        ['a title/H1 mismatch', '# Getting started', '# Different title'],
    ])('rejects %s', (name, before, after) => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/guides/getting-started.md', before, after);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[h1]');
    });

    test('compares the H1 with the trimmed frontmatter title', () => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/guides/getting-started.md', 'title: Getting started', 'title: " Getting started "');

        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        ['a missing', 'Represent an operation without a preview.'],
        [
            'a duplicate',
            [
                'Represent an operation.',
                '',
                '```ts',
                'const first = useCommand(() => \'first\');',
                '```',
                '',
                '```ts',
                'const second = useCommand(() => \'second\');',
                '```',
            ].join('\n'),
        ],
        [
            'an indented',
            [
                'Represent an operation.',
                '',
                '    const command = useCommand(() => \'done\');',
            ].join('\n'),
        ],
        [
            'a 13-nonblank-line',
            [
                'Represent an operation.',
                '',
                '```ts',
                ...Array.from({ length: 13 }, (_, index) => `step${index + 1}();`),
                '```',
            ].join('\n'),
        ],
    ])('rejects %s Pattern Overview preview', (name, overview) => {
        const root = createFixture();
        roots.push(root);
        replaceSectionContent(root, 'docs/patterns/command.md', 'Overview', overview);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toMatch(
            /docs\/patterns\/command\.md:\d+:\d+ \[pattern-overview\]/u,
        );
    });

    test('accepts 12 nonblank Overview code lines with blank lines between them', () => {
        const root = createFixture();
        roots.push(root);
        const codeLines = Array.from(
            { length: 12 },
            (_, index) => `step${index + 1}();`,
        ).join('\n\n');
        replaceSectionContent(
            root,
            'docs/patterns/command.md',
            'Overview',
            `Represent an operation.\n\n\`\`\`ts\n${codeLines}\n\`\`\``,
        );

        expect(runValidator(root).status).toBe(0);
    });

    test('ignores code in a footnote definition when counting Overview previews', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/patterns/command.md',
            'The caller can execute the represented work when it is needed.',
            [
                'The caller can execute the represented work when it is needed.',
                '',
                '[^hidden-preview]:',
                '    ```ts',
                '    const hidden = useCommand(() => true);',
                '    ```',
            ].join('\n'),
        );

        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        'docs/patterns/command.md',
        'docs/patterns/chain-of-responsibility.md',
        'docs/patterns/invoker.md',
    ])('requires Composition on initial Pattern page %s', (file) => {
        const root = createFixture();
        roots.push(root);
        removeSection(root, file, 'Composition');

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toMatch(
            new RegExp(`${file.replaceAll('.', '\\.')}:\\d+:\\d+ \\[pattern-composition\\]`, 'u'),
        );
    });

    test('allows a future valid Pattern page to omit Composition', () => {
        const root = createFixture();
        roots.push(root);
        fs.cpSync(
            path.join(root, 'docs/patterns/command.md'),
            path.join(root, 'docs/patterns/future-pattern.md'),
        );
        replace(root, 'docs/patterns/future-pattern.md', 'title: Command', 'title: Future pattern');
        replace(root, 'docs/patterns/future-pattern.md', '# Command', '# Future pattern');
        replace(root, 'docs/patterns/future-pattern.md', 'order: 2', 'order: 4');
        removeSection(root, 'docs/patterns/future-pattern.md', 'Composition');
        replace(
            root,
            'README.md',
            '- [Command]',
            '- [Future pattern](https://github.com/example/docs-check/blob/main/docs/patterns/future-pattern.md)\n- [Command]',
        );

        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        ['an ordered', '1. Combine Command with Chain of Responsibility.'],
        ['an absent', 'Describe the composition without a list.'],
        ['a nested-only', '> - Combine Command with Chain of Responsibility.'],
        ['an empty', '-'],
        [
            'a four-item',
            [
                '- Combine Command with Chain.',
                '- Combine Command with Invoker.',
                '- Combine Chain with Invoker.',
                '- Combine all three patterns.',
            ].join('\n'),
        ],
        [
            'multiple',
            [
                '- Combine Command with Chain.',
                '',
                'A separate explanation.',
                '',
                '- Combine Command with Invoker.',
            ].join('\n'),
        ],
        [
            'a nested-child',
            [
                '- Combine Command with Chain.',
                '  - Add Invoker later.',
            ].join('\n'),
        ],
    ])('rejects %s Composition list', (name, list) => {
        const root = createFixture();
        roots.push(root);
        replaceSectionContent(
            root,
            'docs/patterns/command.md',
            'Composition',
            compositionContent(list),
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[pattern-composition]');
    });

    test.each([
        ['a missing', null],
        [
            'a duplicate',
            `${COMPOSITION_PREVIEW}\n\n\`\`\`ts\nconst second = useCommand(() => true);\n\`\`\``,
        ],
        [
            'a footnote-only',
            [
                '[^preview]:',
                '    ```ts',
                '    const hidden = useCommand(() => true);',
                '    ```',
            ].join('\n'),
        ],
        ['an indented', '    const command = useCommand(() => \'accepted\');'],
        [
            'an untagged',
            [
                '```',
                'const command = useCommand(() => \'accepted\');',
                '```',
            ].join('\n'),
        ],
    ])('rejects %s Composition preview', (name, preview) => {
        const root = createFixture();
        roots.push(root);
        replaceSectionContent(
            root,
            'docs/patterns/command.md',
            'Composition',
            compositionContent(COMPOSITION_LIST, preview),
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[pattern-composition]');
    });

    test('requires the Composition list to precede its preview', () => {
        const root = createFixture();
        roots.push(root);
        replaceSectionContent(
            root,
            'docs/patterns/command.md',
            'Composition',
            [COMPOSITION_PREVIEW, COMPOSITION_LIST, COMPOSITION_GUIDE_LINK].join('\n\n'),
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[pattern-composition]');
    });

    test.each([
        [
            'a guide link before the preview',
            [
                COMPOSITION_LIST,
                COMPOSITION_GUIDE_LINK,
                COMPOSITION_PREVIEW,
                'Continue with the local example.',
            ].join('\n\n'),
        ],
        [
            'visible content after the guide link',
            `${compositionContent()}\n\nMore composition detail follows.`,
        ],
        [
            'an indirect reference link',
            compositionContent(
                COMPOSITION_LIST,
                COMPOSITION_PREVIEW,
                'Read [Composing patterns][composition-guide].\n\n[composition-guide]: ../guides/composing-patterns.md',
            ),
        ],
        [
            'a query on the guide link',
            compositionContent(
                COMPOSITION_LIST,
                COMPOSITION_PREVIEW,
                'Read [Composing patterns](../guides/composing-patterns.md?source=pattern).',
            ),
        ],
        [
            'a fragment on the guide link',
            compositionContent(
                COMPOSITION_LIST,
                COMPOSITION_PREVIEW,
                'Read [Composing patterns](../guides/composing-patterns.md#goal).',
            ),
        ],
        [
            'another final target',
            compositionContent(
                COMPOSITION_LIST,
                COMPOSITION_PREVIEW,
                'Read [Command](command.md).',
            ),
        ],
    ])('rejects Composition with %s', (name, composition) => {
        const root = createFixture();
        roots.push(root);
        replaceSectionContent(
            root,
            'docs/patterns/command.md',
            'Composition',
            composition,
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[pattern-composition]');
    });

    test.each([
        ['link', '[command-page]: command.md'],
        ['footnote', '[^note]: Hidden composition note.'],
    ])('ignores a trailing %s definition after the final Composition paragraph', (name, definition) => {
        const root = createFixture();
        roots.push(root);
        replaceSectionContent(
            root,
            'docs/patterns/command.md',
            'Composition',
            `${compositionContent()}\n\n${definition}`,
        );

        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        [
            'list',
            '- Note:\n\n  ## Nested list heading\n\n  [Use this anchor](#nested-list-heading).',
        ],
        [
            'blockquote',
            '> ## Nested blockquote heading\n>\n> [Use this anchor](#nested-blockquote-heading).',
        ],
        [
            'footnote',
            '[^note]:\n    ## Nested footnote heading\n\n    Hidden section-like content.',
        ],
    ])('does not use an H2 inside a %s as a section boundary', (name, nestedHeading) => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/patterns/command.md',
            'The caller can execute the represented work when it is needed.',
            `The caller can execute the represented work when it is needed.\n\n${nestedHeading}`,
        );

        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        ['Guide', 'docs/guides/getting-started.md'],
        ['Reference', 'docs/reference/invoker-tasks.md'],
    ])('does not apply Pattern teaching diagnostics to a %s page', (name, file) => {
        const root = createFixture();
        roots.push(root);
        replace(root, file, 'description:', 'description:');

        const result = runValidator(root);

        expect(result.status).toBe(0);
        expect(outputOf(result)).not.toContain('[pattern-overview]');
        expect(outputOf(result)).not.toContain('[pattern-composition]');
    });

    test.each([
        ['backtick', '```ts', '```'],
        ['tilde', '~~~ts', '~~~'],
    ])('rejects an untagged %s fence', (name, before, after) => {
        const root = createFixture();
        roots.push(root);
        const file = name === 'backtick' ? 'docs/patterns/command.md' : 'docs/patterns/invoker.md';
        replace(root, file, before, after);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[code-fence]');
        expect(outputOf(result)).toContain('[pattern-overview]');
    });

    test.each([
        ['blockquote', '> ```\n> const ready = true;\n> ```'],
        ['list', '- Example:\n\n  ```\n  const ready = true;\n  ```'],
    ])('rejects an untagged fence nested in a %s', (name, nestedCode) => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/getting-started.md',
            '```ts\nconst ready = true;\n```',
            nestedCode,
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[code-fence]');
    });

    test('accepts tagged fences and indented code blocks', () => {
        const root = createFixture();
        roots.push(root);

        expect(runValidator(root).status).toBe(0);
    });

    test('does not treat YAML delimiters inside a tagged fence as frontmatter', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/patterns/command.md',
            'const command = useCommand(() => undefined);',
            '---\nexample: value\n---',
        );

        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        ['raw HTML', 'Create a small workflow.', '<aside>Not portable.</aside>'],
        ['an MDC component line', 'Create a small workflow.', '::notice'],
        ['an MDC container close', 'Create a small workflow.', '::'],
        ['an MDC text directive', 'Create a small workflow.', ':notice[Not portable]'],
        ['an MDC attribute directive', 'Create a small workflow.', ':notice{kind="warning"}'],
        ['a root-relative docs link', 'Create a small workflow.', '[Bad](/docs/patterns/command.md)'],
        ['a tilde docs alias', 'Create a small workflow.', '[Bad](~/docs/patterns/command.md)'],
        ['an at-sign docs alias', 'Create a small workflow.', '[Bad](@/docs/patterns/command.md)'],
    ])('rejects %s outside code', (name, before, after) => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/guides/getting-started.md', before, after);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[portability]');
    });

    test('allows directive-like and alias text in code', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/getting-started.md',
            'const ready = true;',
            'const samples = ["::notice", "@/docs/example.md"];',
        );

        expect(runValidator(root).status).toBe(0);
    });

    test('resolves inline, reference, and GFM table links', () => {
        const root = createFixture();
        roots.push(root);

        expect(runValidator(root).status).toBe(0);
    });

    test('does not remotely test external URLs', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/getting-started.md',
            'Create a small workflow.',
            'Create a small workflow with [external context](https://example.invalid/missing).',
        );

        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        'http://example.com/docs',
        'mailto:docs@example.com',
        '//example.com/docs',
        'https://',
        'https://%',
    ])('rejects unsupported external URL %s', (url) => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/getting-started.md',
            'Create a small workflow.',
            `Create a small workflow with [external context](${url}).`,
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[link] external link');
        expect(outputOf(result)).toContain('must be an absolute https:// URL');
    });

    test('uses the first duplicate reference definition like CommonMark', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/getting-started.md',
            '[command-doc]: ../patterns/command.md',
            '[command-doc]: ../patterns/missing.md\n[command-doc]: ../patterns/command.md',
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('docs/patterns/missing.md');
    });

    test('ignores later duplicate reference definitions', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/getting-started.md',
            '[command-doc]: ../patterns/command.md',
            '[command-doc]: ../patterns/command.md\n[command-doc]: ../patterns/missing.md',
        );

        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        ['reference definition', 'docs/guides/getting-started.md', '../patterns/command.md', '../patterns/missing.md'],
        ['GFM table', 'docs/guides/composing-patterns.md', '../patterns/command.md', '../patterns/missing.md'],
    ])('rejects a missing target from a %s link', (name, file, before, after) => {
        const root = createFixture();
        roots.push(root);
        replace(root, file, before, after);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[link]');
    });

    test.each([
        ['a missing target', 'command.md', 'missing.md', '[link]'],
        ['a wrong-case target', 'command.md', 'Command.md', '[link]'],
        ['a repository escape', 'command.md', '../../../../outside.md', '[link]'],
        ['an invalid anchor', '#duplicate-heading-1', '#not-a-real-heading', '[link-fragment]'],
    ])('rejects %s', (name, before, after, rule) => {
        const root = createFixture();
        roots.push(root);
        const file = name === 'an invalid anchor'
            ? 'docs/guides/getting-started.md'
            : 'docs/patterns/chain-of-responsibility.md';
        replace(root, file, before, after);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain(rule);
    });

    test('rejects an absolute filesystem link to an existing repository file', () => {
        const root = createFixture();
        roots.push(root);
        const absoluteTarget = path.join(root, 'docs/patterns/command.md');
        replace(
            root,
            'docs/patterns/chain-of-responsibility.md',
            'command.md',
            absoluteTarget,
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain(
            `[link] internal link "${absoluteTarget}" must target a relative .md file`,
        );
    });

    test('accepts duplicate, formatted, Unicode, and percent-encoded heading anchors', () => {
        const root = createFixture();
        roots.push(root);

        expect(runValidator(root).status).toBe(0);
    });

    test.each([
        'docs/patterns/command.md',
        'https://gitlab.com/example/docs-check/blob/main/docs/patterns/command.md',
        'https://github.com/other/docs-check/blob/main/docs/patterns/command.md',
        'https://github.com/example/other/blob/main/docs/patterns/command.md',
        'https://github.com/example/docs-check/blob/dev/docs/patterns/command.md',
    ])('rejects non-canonical README target %s', (target) => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'README.md',
            'https://github.com/example/docs-check/blob/main/docs/patterns/command.md',
            target,
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[readme-links]');
    });

    test('rejects same-repository canonical URLs inside canonical pages', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/getting-started.md',
            '../patterns/command.md',
            'https://github.com/example/docs-check/blob/main/docs/patterns/command.md',
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[portability] canonical link');
        expect(outputOf(result)).toContain('must use a repository-relative .md path');
    });

    test.each([
        'docs/patterns/missing.md',
        'docs/patterns/Command.md',
    ])('rejects same-repository canonical URL target %s', (target) => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/getting-started.md',
            '../patterns/command.md',
            `https://github.com/example/docs-check/blob/main/${target}`,
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[portability] canonical link');
    });

    test('requires a direct README link for an additional primary page', () => {
        const root = createFixture();
        roots.push(root);
        fs.cpSync(
            path.join(root, 'docs/guides/getting-started.md'),
            path.join(root, 'docs/guides/additional-guide.md'),
        );
        replace(root, 'docs/guides/additional-guide.md', 'title: Getting started', 'title: Additional guide');
        replace(root, 'docs/guides/additional-guide.md', '# Getting started', '# Additional guide');
        replace(root, 'docs/guides/additional-guide.md', 'order: 1', 'order: 4');
        replace(
            root,
            'docs/guides/getting-started.md',
            '## Next steps',
            'Read the [additional guide](./additional-guide.md).\n\n## Next steps',
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain(
            'README must directly link docs/guides/additional-guide.md',
        );
        expect(outputOf(result)).not.toContain(
            'docs/guides/additional-guide.md:1:1 [reachability]',
        );
    });

    test('requires direct primary inbound links to references and global reachability', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/composing-patterns.md',
            ' and [operation errors](../reference/operation-errors.md)',
            '',
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[reference-inbound]');
        expect(outputOf(result)).toContain('[reachability]');
    });

    test('does not count headings inside footnote definitions as page structure', () => {
        const root = createFixture();
        roots.push(root);
        replace(
            root,
            'docs/guides/getting-started.md',
            '## Goal\n\nCreate a small workflow.',
            '[^hidden]:\n    ## Goal\n\n    Create a small workflow.',
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain(
            '[sections] missing required H2 section "Goal"',
        );
    });

    test('does not count links inside unreferenced footnotes as graph edges', () => {
        const root = createFixture();
        roots.push(root);
        fs.cpSync(
            path.join(root, 'docs/reference/operation-errors.md'),
            path.join(root, 'docs/reference/hidden-reference.md'),
        );
        replace(root, 'docs/reference/hidden-reference.md', 'title: Operation errors', 'title: Hidden reference');
        replace(root, 'docs/reference/hidden-reference.md', '# Operation errors', '# Hidden reference');
        replace(root, 'docs/reference/hidden-reference.md', 'order: 3', 'order: 4');
        replace(
            root,
            'docs/guides/getting-started.md',
            'Create a small workflow.',
            'Create a small workflow.\n\n[^hidden]:\n    [Hidden reference](../reference/hidden-reference.md)',
        );

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain(
            'docs/reference/hidden-reference.md:1:1 [reference-inbound]',
        );
        expect(outputOf(result)).toContain(
            'docs/reference/hidden-reference.md:1:1 [reachability]',
        );
    });

    test('rejects an unreachable future canonical page', () => {
        const root = createFixture();
        roots.push(root);
        fs.cpSync(
            path.join(root, 'docs/guides/getting-started.md'),
            path.join(root, 'docs/guides/orphan.md'),
        );
        replace(root, 'docs/guides/orphan.md', 'title: Getting started', 'title: Orphan');
        replace(root, 'docs/guides/orphan.md', '# Getting started', '# Orphan');
        replace(root, 'docs/guides/orphan.md', 'order: 1', 'order: 4');

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('docs/guides/orphan.md:1:1 [reachability]');
    });

    test('accepts named, type-only, and export-star public exports', () => {
        const root = createFixture();
        roots.push(root);

        expect(runValidator(root).status).toBe(0);
    });

    test('rejects internal and misspelled exports', () => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/patterns/command.md', 'exports: [useCommand]', 'exports: [useCommand, internalOnly, useComand]');
        write(root, 'src/internal.ts', 'export const internalOnly = true;\n');

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[exports] public export "internalOnly" was not found');
        expect(outputOf(result)).toContain('[exports] public export "useComand" was not found');
    });

    test('ignores service, migration, and planning Markdown', () => {
        const root = createFixture();
        roots.push(root);
        write(root, 'docs/authoring.md', '<broken>\n```\n');
        write(root, 'docs/migration/ignored.md', '::not-portable\n');
        write(root, 'docs/plans/ignored.md', '[escape](../../outside.md)\n');

        expect(runValidator(root).status).toBe(0);
    });

    test('aggregates diagnostics in stable file/location/rule/message order', () => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/guides/getting-started.md', '## Goal', '## Unknown');
        replace(root, 'docs/guides/getting-started.md', '```ts', '```');
        replace(root, 'docs/patterns/command.md', 'exports: [useCommand]', 'exports: [missingExport]');
        replaceSectionContent(
            root,
            'docs/patterns/command.md',
            'Overview',
            'Represent an operation without a preview.',
        );
        replaceSectionContent(
            root,
            'docs/patterns/command.md',
            'Composition',
            compositionContent(COMPOSITION_LIST, null),
        );

        const first = runValidator(root);
        const second = runValidator(root);
        const lines = outputOf(first).trim().split('\n');
        const parsedLines = lines.map(parseDiagnostic);

        expect(first.status).toBe(1);
        expect(outputOf(second)).toBe(outputOf(first));
        expect(lines.length).toBeGreaterThanOrEqual(3);
        expect(lines).toEqual(
            [...parsedLines].sort(compareParsedDiagnostics).map(({ line }) => line),
        );
        expect(outputOf(first)).toContain('[code-fence]');
        expect(outputOf(first)).toContain('[sections]');
        expect(outputOf(first)).toContain('[exports]');
        expect(outputOf(first)).toContain('[pattern-overview]');
        expect(outputOf(first)).toContain('[pattern-composition]');
    });

    test('does not modify an invalid tree while reporting failures', () => {
        const root = createFixture();
        roots.push(root);
        replace(root, 'docs/guides/getting-started.md', '## Goal', '## Unknown');
        const before = hashTree(root);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(hashTree(root)).toBe(before);
    });
});
