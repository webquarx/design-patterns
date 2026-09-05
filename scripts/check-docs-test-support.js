const assert = require('assert');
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
        assert.match(content, before);
    } else {
        assert.ok(content.includes(before));
    }
    write(root, relativePath, content.replace(before, after));
}

function replaceSectionContent(root, relativePath, heading, content) {
    const source = read(root, relativePath);
    const marker = `## ${heading}\n\n`;
    const start = source.indexOf(marker);
    assert.ok(start >= 0);
    const contentStart = start + marker.length;
    const nextHeading = source.indexOf('\n## ', contentStart);
    assert.ok(nextHeading >= 0);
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
    assert.ok(start >= 0);
    const nextHeading = source.indexOf('\n## ', start + marker.length);
    assert.ok(nextHeading >= 0);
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

module.exports = {
    COMPOSITION_GUIDE_LINK,
    COMPOSITION_LIST,
    COMPOSITION_PREVIEW,
    FIXTURE_PATH,
    compositionContent,
    createFixture,
    hashTree,
    outputOf,
    read,
    removeSection,
    replace,
    replaceSectionContent,
    runValidator,
    write,
};
