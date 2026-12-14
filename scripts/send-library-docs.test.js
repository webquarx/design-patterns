const { execFileSync, spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const YAML = require('yaml');

const workflowPath = path.join(__dirname, '../.github/workflows/send-library-docs.yml');
const source = 'webquarx/design-patterns';
const sha = 'a'.repeat(40);
const event = () => ({
    number: 25,
    pull_request: {
        number: 25,
        merged: true,
        html_url: `https://github.com/${source}/pull/25`,
        merge_commit_sha: sha,
        base: { ref: 'main', repo: { full_name: source } },
    },
});

function exercise(payload, overrides = {}) {
    const workflow = YAML.parse(fs.readFileSync(workflowPath, 'utf8'));
    const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'library-dispatch-'));
    try {
        const eventPath = path.join(directory, 'event.json');
        const recordPath = path.join(directory, 'request.json');
        const mockPath = path.join(directory, 'fetch.mjs');
        fs.writeFileSync(eventPath, JSON.stringify(payload));
        fs.writeFileSync(mockPath, `
            import { writeFileSync } from 'node:fs';
            globalThis.fetch = async (url, options) => {
                writeFileSync(process.env.RECORD_PATH, JSON.stringify({ url, ...options }));
                if (process.env.FAIL_TRANSPORT === 'true') throw new Error('fixture-token transport detail');
                return { ok: process.env.RESPONSE_STATUS === '200', status: Number(process.env.RESPONSE_STATUS) };
            };
        `);
        const result = spawnSync('bash', ['-e', '-c', workflow.jobs.dispatch.steps[0].run], {
            encoding: 'utf8',
            env: {
                ...process.env,
                NODE_OPTIONS: `--import=${mockPath}`,
                GITHUB_EVENT_PATH: eventPath,
                GITHUB_REPOSITORY: source,
                DOCS_PUBLICATION_ENABLED: 'true',
                GH_TOKEN: 'fixture-token',
                RECORD_PATH: recordPath,
                RESPONSE_STATUS: '200',
                ...overrides,
            },
        });
        return {
            ...result,
            request: fs.existsSync(recordPath) ? JSON.parse(fs.readFileSync(recordPath, 'utf8')) : null,
        };
    } finally {
        fs.rmSync(directory, { recursive: true, force: true });
    }
}

test('sender uses a trusted closed-PR event and no checkout or contributor command', () => {
    const workflow = YAML.parse(fs.readFileSync(workflowPath, 'utf8'));
    expect(workflow.on).toEqual({ pull_request_target: { types: ['closed'], branches: ['main'] } });
    expect(workflow.permissions).toEqual({});
    expect(workflow.jobs.dispatch['runs-on']).toBe('ubuntu-24.04');
    expect(workflow.jobs.dispatch.if).toContain('github.repository == \'webquarx/design-patterns\'');
    expect(workflow.jobs.dispatch.if).toContain('github.event.pull_request.merged == true');
    expect(workflow.jobs.dispatch.if).toContain('vars.DOCS_PUBLICATION_ENABLED == \'true\'');
    expect(workflow.jobs.dispatch.steps).toHaveLength(1);
    expect(workflow.jobs.dispatch.steps[0].uses).toBeUndefined();
    expect(workflow.jobs.dispatch.steps[0].run).not.toContain('${{');
    execFileSync('bash', ['-n'], { input: workflow.jobs.dispatch.steps[0].run });
});

test('merged main PR sends the receiver exactly the merged SHA and canonical PR URL', () => {
    const payload = event();
    payload.pull_request.head = { repo: { full_name: 'contributor/fork' }, sha: 'b'.repeat(40) };
    const result = exercise(payload);
    expect(result.status).toBe(0);
    expect(result.request.url).toBe('https://api.github.com/repos/webquarx/website/actions/workflows/publish-library-docs.yml/dispatches');
    expect(result.request.method).toBe('POST');
    expect(JSON.parse(result.request.body)).toEqual({
        ref: 'develop',
        inputs: { source_pr: `https://github.com/${source}/pull/25`, source_sha: sha, retry_closed: false },
    });
    expect(result.request.headers.Authorization).toBe('Bearer fixture-token');
    expect(result.stdout + result.stderr).not.toContain('fixture-token');
});

test.each(['disabled', 'unmerged', 'other-base', 'other-repository'])(
    '%s does not dispatch',
    (scenario) => {
        const payload = event();
        const env = {};
        if (scenario === 'disabled') env.DOCS_PUBLICATION_ENABLED = 'false';
        if (scenario === 'unmerged') payload.pull_request.merged = false;
        if (scenario === 'other-base') payload.pull_request.base.ref = 'develop';
        if (scenario === 'other-repository') env.GITHUB_REPOSITORY = 'contributor/fork';
        const result = exercise(payload, env);
        expect(result.status).toBe(0);
        expect(result.request).toBeNull();
    },
);

test.each(['sha', 'sha-newline', 'sha-array', 'url', 'number'])('malformed merged PR %s fails before sending', (field) => {
    const payload = event();
    if (field === 'sha') payload.pull_request.merge_commit_sha = 'main';
    if (field === 'sha-newline') payload.pull_request.merge_commit_sha += '\n';
    if (field === 'sha-array') payload.pull_request.merge_commit_sha = [sha];
    if (field === 'url') payload.pull_request.html_url = 'https://example.com/pull/25';
    if (field === 'number') payload.number = 26;
    const result = exercise(payload);
    expect(result.status).not.toBe(0);
    expect(result.request).toBeNull();
});

test.each(['api', 'transport'])('%s failure is visible without credential or response disclosure', (failure) => {
    const result = exercise(event(), failure === 'api' ? { RESPONSE_STATUS: '403' } : { FAIL_TRANSPORT: 'true' });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toContain('Website dispatch');
    expect(result.stdout + result.stderr).not.toContain('fixture-token');
});
