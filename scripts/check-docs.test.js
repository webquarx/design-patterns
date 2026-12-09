const fs = require('fs');
const os = require('os');
const path = require('path');
const {
    COMPOSITION_LIST,
    FIXTURE_PATH,
    compositionContent,
    createFixture,
    hashTree,
    outputOf,
    read,
    replace,
    replaceSectionContent,
    runValidator,
    write,
} = require('./check-docs-test-support');

// Public heading fragments from the immutable pre-migration README.
const LEGACY_README_FRAGMENTS = [
    'design-patterns',
    'description',
    'chain-of-responsibility',
    'constructing-a-chain',
    'using-a-function-instead-of-a-step',
    'constructing-with-usechain-function',
    'merging-chains',
    'merging-with-nesting',
    'chain-with-a-condition',
    'using-the-command-as-a-chain-of-responsibility-step',
    'command',
    'constructing-a-command',
    'command-with-a-condition',
    'constructing-with-usecommand-function',
    'merging-object-properties-with-usecommand',
    'using-the-chain-of-responsibility-as-a-command',
    'invoker',
    'constructing-an-invoker',
    'setting-execution-limits',
    'concurrent',
    'retries',
    'timeout',
    'invoker-tasks',
    'task-statuses',
    'task-limits',
    'task-result',
    'task-key',
    'usetask-function',
    'retrieving-all-tasks',
    'execution-strategies',
    'all-strategy',
    'allsettled-strategy',
    'any-strategy',
    'race-strategy',
    'custom-strategy',
    'parallel',
    'errors',
    'operation-timeout',
    'operation-canceled',
];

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

    test.each([
        ['guide', 'docs/guides/getting-started.md', 'Getting started', 'Goal'],
        ['reference', 'docs/reference/invoker-tasks.md', 'Invoker tasks', 'Overview'],
        ['pattern', 'docs/patterns/command.md', 'Command', 'Overview'],
    ])('requires root structural headings in a %s', (name, file, title, section) => {
        const root = createFixture();
        roots.push(root);
        ['> ', '- '].forEach((prefix) => {
            [1, 2].forEach((depth) => {
                const heading = depth === 1 ? `# ${title}` : `## ${section}`;
                const original = read(root, file);
                replace(root, file, `\n${heading}\n`, `\n${prefix}${heading}\n`);
                const result = runValidator(root);
                expect(result.status).toBe(1);
                expect(outputOf(result)).toContain(depth === 1 ? '[h1]' : '[sections]');
                write(root, file, original);
            });
        });
    });

    test.each([
        ['thematic breaks', '\n---\n\nExample: explanation\n\n---\n'],
        ['setext sections', null],
    ])('accepts ordinary Markdown %s', (name, addition) => {
        const root = createFixture();
        roots.push(root);
        const file = 'docs/guides/getting-started.md';
        if (addition) {
            write(root, file, read(root, file) + addition);
        } else {
            replace(root, file, '## Goal', 'Goal\n---');
            replace(root, file, '## Examples', 'Examples\n---');
        }
        const result = runValidator(root);
        expect(outputOf(result)).toBe('');
        expect(result.status).toBe(0);
    });

    test.each([
        'extra: block',
        'title: [',
        'title: Duplicate\n',
        '\ntitle: Duplicate\n',
        'description: Duplicate\n\norder: 2\n',
        'type: guide\n\nexports: [useCommand]\n',
        'title: [\n',
    ])('rejects duplicate frontmatter %s', (body) => {
        const root = createFixture();
        roots.push(root);
        const file = 'docs/guides/getting-started.md';
        write(root, file, `${read(root, file)}\n---\n${body}\n---\n`);
        const result = runValidator(root);
        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[frontmatter]');
    });

    test.each([
        ['repeat-heading', 0],
        ['repeat-heading-1', 0],
        ['caf%C3%A9', 0],
        ['removed-setup', 1],
    ])('checks README fragment %s', (fragment, status) => {
        const root = createFixture();
        roots.push(root);
        write(root, 'README.md', `${read(root, 'README.md')}\n## Repeat *heading*\n\n## Repeat heading\n\n## Café\n`);
        const file = 'docs/guides/getting-started.md';
        write(root, file, `${read(root, file)}\n[Package](../../README.md#${fragment}).\n`);
        const result = runValidator(root);
        expect(result.status).toBe(status);
        if (status) {
            expect(outputOf(result)).toContain('[link-fragment]');
        } else {
            expect(outputOf(result)).toBe('');
        }
    });

    test.each([
        ['live', '<a name="legacy-command"></a>', 0],
        ['fenced', '```html\n<a name="legacy-command"></a>\n```', 1],
        ['commented', '<!--\n<a name="legacy-command"></a>\n-->', 1],
        ['unclosed', '<a name="legacy-command">', 1],
    ])('checks %s README compatibility anchors', (name, addition, status) => {
        const root = createFixture();
        roots.push(root);
        write(root, 'README.md', `${read(root, 'README.md')}\n${addition}\n`);
        const file = 'docs/guides/getting-started.md';
        write(root, file, `${read(root, file)}\n[Legacy Command](../../README.md#legacy-command).\n`);

        const result = runValidator(root);

        expect(result.status).toBe(status);
        if (status) {
            expect(outputOf(result)).toContain('[link-fragment]');
        } else {
            expect(outputOf(result)).toBe('');
        }
    });

    test('keeps every legacy README fragment reachable in the package landing page', () => {
        const root = createFixture();
        roots.push(root);
        const packageReadme = fs.readFileSync(path.join(__dirname, '..', 'README.md'), 'utf8');
        write(root, 'README.md', packageReadme.replaceAll(
            'https://github.com/webquarx/design-patterns/blob/main/',
            'https://github.com/example/docs-check/blob/main/',
        ));
        const links = LEGACY_README_FRAGMENTS
            .map((fragment) => `[${fragment}](../../README.md#${fragment})`)
            .join('\n');
        const file = 'docs/guides/getting-started.md';
        write(root, file, `${read(root, file)}\n${links}\n`);

        const result = runValidator(root);

        expect(outputOf(result)).toBe('');
        expect(result.status).toBe(0);
    });

    test.each([
        ['docs/reference/invoker-tasks.md', 0, null],
        ['docs/reference/invoker-tasks.md#definitions', 0, null],
        ['docs/reference/missing.md', 1, '[readme-links]'],
        ['docs/reference/invoker-tasks.md#removed', 1, '[link-fragment]'],
    ])('checks README reference destination %s', (target, status, rule) => {
        const root = createFixture();
        roots.push(root);
        const link = `[Tasks](https://github.com/example/docs-check/blob/main/${target})`;
        write(root, 'README.md', `${read(root, 'README.md')}\n${link}\n`);

        const result = runValidator(root);

        expect(result.status).toBe(status);
        if (rule) {
            expect(outputOf(result)).toContain(rule);
        } else {
            expect(outputOf(result)).toBe('');
        }
    });

    test.each([
        'docs/reference/missing.md#removed',
        './docs/reference/invoker-tasks.md',
        '/docs/reference/invoker-tasks.md',
        'docs/../docs/reference/invoker-tasks.md',
    ])('rejects relative README canonical link %s', (target) => {
        const root = createFixture();
        roots.push(root);
        write(root, 'README.md', `${read(root, 'README.md')}\n[Tasks](${target})\n`);

        const result = runValidator(root);

        expect(result.status).toBe(1);
        expect(outputOf(result)).toContain('[readme-links]');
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
