const fs = require('fs');
const path = require('path');

const {
    COMPOSITION_GUIDE_LINK,
    COMPOSITION_LIST,
    COMPOSITION_PREVIEW,
    compositionContent,
    createFixture,
    outputOf,
    removeSection,
    replace,
    replaceSectionContent,
    runValidator,
} = require('./check-docs-test-support');

describe('Pattern teaching validator', () => {
    const roots = [];

    afterEach(() => {
        roots.splice(0).forEach((root) => fs.rmSync(root, { recursive: true, force: true }));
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
        ['a definition-only', '- [hidden]: command.md'],
        ['a footnoteDefinition-only', '- [^hidden]: Hidden item.'],
    ])('rejects %s Composition list item', (name, list) => {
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
        expect(outputOf(result)).toContain(
            '[pattern-composition] Composition list items must not be empty',
        );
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

    test('accepts a direct guide link inside inline emphasis', () => {
        const root = createFixture();
        roots.push(root);
        replaceSectionContent(
            root,
            'docs/patterns/command.md',
            'Composition',
            compositionContent(
                COMPOSITION_LIST,
                COMPOSITION_PREVIEW,
                'Read *[Composing patterns](../guides/composing-patterns.md)*.',
            ),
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

    test('does not apply Pattern teaching diagnostics to Guide or Reference pages', () => {
        const root = createFixture();
        roots.push(root);

        const result = runValidator(root);

        expect(result.status).toBe(0);
        expect(outputOf(result)).not.toContain('[pattern-overview]');
        expect(outputOf(result)).not.toContain('[pattern-composition]');
    });
});
