---
title: Documentation Content Contract - Plan
type: docs
date: 2026-09-04
topic: documentation-content-contract
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-brainstorm
execution: code
---

# Documentation Content Contract - Plan

## Goal Capsule

- **Objective:** Developers and coding agents can quickly understand, evaluate, and correctly use the library through a concise README and consistent documentation without losing the guidance in the current manual.
- **Means:** Perform a source-first README migration into portable, validated Markdown documents, then refocus the README as the package landing page (KTD1-KTD4).
- **Product authority:** The canonical documentation in this repository owns the library guidance; future website and Agent Skill consumers derive from it but are not part of this work.
- **Execution profile:** Repository-local documentation and validation tooling only; public API and runtime behavior remain unchanged.
- **Tail ownership:** Implementation includes CI wiring, package-content inspection, migration audit, and manual agent-use verification; commit, push, release, website work, and Skill packaging are not included.
- **Open blockers:** None.

---

## Product Contract

### Summary

Replace the monolithic README manual through a source-first migration into a human-first documentation set that is easy to navigate, validate, and extend. Keep the README useful as a landing page for npm, repository visitors, search systems, and coding agents, while a coverage ledger and automated checks protect the migrated material.

**Product Contract preservation:** restructured for implementation planning; meaning and stable IDs are preserved.

### Problem Frame

The repository currently has one 905-line README that combines the package introduction with complete guides for Chain of Responsibility, Command, and Invoker. This makes the entry point difficult to scan and leaves no reusable content boundary for the future website or Agent Skill.

The existing text contains more than API signatures. It explains asynchronous behavior, composition between patterns, conditional execution, task limits and statuses, strategy semantics, errors, and known mistakes. A mechanical split could make those details harder to discover or silently discard them.

### Key Decisions

- **Use a shared frontmatter contract with type-specific templates** (session-settled: user-directed — chosen over one universal document template: guides, patterns, and references need different narrative structures). Governs R6-R8.
- **Write canonical documentation for humans first** (session-settled: user-approved — chosen over agent-oriented source prose: agents benefit from the same clear technical material when routing and rules live elsewhere). Governs R1, R9.
- **Use a selective two-level documentation structure** (session-settled: user-directed — chosen over three large pattern pages and generated fragments: it keeps documents coherent while preventing Invoker from becoming another monolith). Governs R7.
- **Enforce required sections in strict order** (session-settled: user-directed — chosen over presence-only validation: predictable placement improves navigation and downstream consumption). Governs R8, R13.
- **Preserve semantics and the current writing voice** (session-settled: user-approved — chosen over verbatim migration or a newly standardized synthetic voice: wording may improve while the documentation remains recognizably human). Governs R3, R4, R9.
- **Keep delivery mechanisms consumer-independent** (session-settled: user-approved — chosen over binding the source to a neighboring Nuxt checkout or Skill directory: those consumers do not yet define a stable transport contract). Governs R1, R15.
- **Exclude detailed docs from the npm package in this phase** (session-settled: user-approved — chosen over publishing them immediately: packaging becomes an intentional later decision rather than an accidental API promise). Governs R15.
- **Lead the README quick start with Command and Invoker, then show Conditional Chain briefly** (session-settled: user-directed — chosen over a Chain-only introduction or a combined example of all three patterns: a short concurrency-limited parallel workflow gives readers an immediate practical result, while a compact `canExecute`/`elseChain` example reveals conditional pipelines without overloading either example). Governs R2.
- **Scope canonical content to three explicit directories** (session-settled: user-approved — chosen over treating every Markdown file under `docs/` as content: plans and authoring instructions follow different contracts). Governs R6, R7, R12, R13.

### Requirements

**Content authority and migration**

- R1. Canonical documentation must use portable Markdown that remains useful without a website renderer or agent-specific instructions.
- R2. The README must remain a substantive landing page that explains the package, installation, value, and available patterns. Its primary quick start must use one short Command-to-Invoker scenario to run asynchronous commands in parallel with a concurrency limit, followed by a shorter Conditional Chain example using `useChain`, `canExecute`, and `elseChain`. It must link to every primary guide and pattern page; every reference page must be reachable from a relevant primary page, and the canonical set must contain no orphaned content documents.
- R3. The README at the start of migration must be fixed as the audit baseline. Before destinations are assigned, the migration coverage ledger must inventory every meaningful heading-scoped fact, caveat, behavior description, and example, then record a destination or an explicit merge decision for each entry.
- R4. During migration, representative API claims, behavior descriptions, and code examples must be verified against the public package exports and existing behavior tests. Automated compilation of every documentation example remains outside this phase.
- R5. The first documentation set must add concise guidance for installation, quick start, choosing among the three public pattern areas, when to use or avoid each pattern, and mistakes already evidenced by the current manual.

**Document contract**

- R6. Every canonical content document must declare `title`, `description`, `type`, and `order`; `exports` is optional and is reserved for pages that document public package exports. The `order` value must be unique within the document's canonical content directory.
- R7. The canonical content set must consist of `docs/guides/`, `docs/patterns/`, and `docs/reference/`. The initial files must be `getting-started.md`, `choosing-a-pattern.md`, and `composing-patterns.md` under guides; `chain-of-responsibility.md`, `command.md`, and `invoker.md` under patterns; and `invoker-tasks.md`, `execution-strategies.md`, and `operation-errors.md` under reference.
- R8. Each `pattern`, `guide`, or `reference` document must follow its required section order, with optional sections accepted only at their declared positions.
- R9. Canonical prose must use natural technical English close to the explanatory style of the current README, while correcting grammar and avoiding keyword stuffing, Nuxt/MDC syntax, and prompt-like instructions to agents.

**Contributor guidance and validation**

- R10. The repository must provide `docs/authoring.md` as the authoring contract. It must define frontmatter, templates, editorial style with representative examples grounded in the current README, linking rules, README boundaries, and an author checklist.
- R11. Repository-level agent instructions must route documentation contributors to the authoring contract without duplicating its normative rules.
- R12. A read-only documentation check must validate the entire canonical set under `docs/guides/`, `docs/patterns/`, and `docs/reference/`, while excluding service and planning documents such as `docs/authoring.md` and `docs/plans/`. It must report all discovered violations with file and line context and return a failing exit code when the contract is broken.
- R13. The documentation check must enforce directory/type agreement, frontmatter fields, title/H1 agreement, allowed section order, internal links and anchors, language-tagged code fences, portable Markdown, unique navigation values, and valid public names in `exports`.
- R14. Documentation validation must run in CI alongside the existing lint and test checks.
- R15. The first release of this structure must keep canonical documents out of the npm package and must not bind them to a particular website or Skill delivery mechanism.

### Documentation Templates

The normative section sequences required by R8 are:

**Pattern**

1. `Overview`
2. `When to use`
3. `When not to use`
4. `Quick start`
5. `API`
6. `Behavior`
7. Optional `Composition`
8. Optional `Advanced usage`
9. `Common mistakes`
10. `Related documentation`

**Guide**

1. `Goal`
2. `Prerequisites`
3. `Workflow`
4. `Examples`
5. `Common mistakes`
6. `Next steps`

**Reference**

1. `Overview`
2. `Definitions`
3. `Behavior`
4. `Examples`
5. Optional `Edge cases`
6. `Related documentation`

The authoring contract itself is a service document and does not need to conform to one of these content templates.

<!-- ce-section: work-relationships -->
### How This Work Fits Together

This plan owns the canonical documentation structure and the README migration. The broader breakdown is contextual and is not a committed roadmap.

- Future Agent Skill work depends on this documentation for self-contained reference material and adds agent routing and behavior rules.
- Future website work depends on this documentation for page content and adds presentation, search, navigation, and version handling.
- A future distribution decision chooses how versioned documents reach the website, Skill, and possibly the npm package without changing their canonical source.

### Acceptance Examples

- AE1. Complete README migration
  - **Covers R3, R5.**
  - **Given:** The README fixed as the migration audit baseline.
  - **When:** A reviewer compares each heading-scoped fact, caveat, behavior description, and example with the coverage ledger's source inventory, then follows every ledger entry to its recorded destination.
  - **Then:** Each meaningful source item remains represented, whether moved, rewritten, or explicitly merged, and no item can disappear before entering the coverage ledger.
- AE2. Accurate migrated guidance
  - **Covers R4.**
  - **Given:** The migrated canonical pages, the public package exports, and the existing behavior tests.
  - **When:** A reviewer checks representative API claims, behavior descriptions, and code examples across Chain of Responsibility, Command, and Invoker.
  - **Then:** The checked guidance uses public names and agrees with behavior evidenced by the tests, without requiring every example to compile automatically in this phase.
- AE3. Agent task application
  - **Covers R1, R4, R5.**
  - **Given:** A coding agent has only the canonical documentation and representative tasks for Chain of Responsibility, Command, and Invoker.
  - **When:** The agent selects a pattern and proposes an implementation for each task.
  - **Then:** Each result chooses a documented fit, uses only public package exports, and avoids the common mistakes described by the documentation.
- AE4. Strict template validation
  - **Covers R8, R12, R13.**
  - **Given:** A pattern document with `Common mistakes` placed before `API`.
  - **When:** Documentation validation runs.
  - **Then:** It reports the ordering violation with the source location and returns a failing exit code.
- AE5. Canonical content scope
  - **Covers R6, R7, R12, R13.**
  - **Given:** Canonical pages in the three content directories, a planning document, and the authoring contract.
  - **When:** Documentation validation discovers files and checks their navigation metadata.
  - **Then:** It validates only canonical content pages, enforces directory/type agreement and `order` uniqueness within each content directory, and does not apply content templates to the planning or authoring documents.
- AE6. Useful landing experience
  - **Covers R2.**
  - **Given:** A developer or coding agent reaches the package README without prior knowledge of the library.
  - **When:** They scan the landing content and follow its documentation paths.
  - **Then:** They can identify the library's purpose, install it, recognize the three pattern areas, run a short concurrency-limited Command-to-Invoker example, understand a compact Conditional Chain example, reach every primary guide and pattern page from the README, and reach every reference from a relevant primary page without encountering an orphaned canonical document.
- AE7. Portable standalone document
  - **Covers R1, R6-R9.**
  - **Given:** A canonical document rendered outside Nuxt and without an Agent Skill.
  - **When:** A reader opens it directly.
  - **Then:** The document remains understandable, navigable, and free of consumer-specific syntax or missing context.
- AE8. Intentional package contents
  - **Covers R15.**
  - **Given:** The package is packed after the new documentation is added.
  - **When:** Its published file list is inspected.
  - **Then:** The canonical documentation directory is absent while the README remains available.

### Success Criteria

- Every meaningful unit in the 905-line README is accounted for by the migration coverage ledger and represented in the resulting documentation.
- Representative API claims, behavior descriptions, and examples agree with public exports and existing behavior tests.
- Every canonical content page passes the shared frontmatter and type-specific template contract.
- The README provides a useful package overview without reproducing the full manual.
- Every primary guide and pattern page is reachable from the README, every reference is reachable from relevant primary content, and no canonical content document is orphaned.
- Documentation validation reports all detectable violations in one run and is required by CI.
- A cold human reader can use the canonical pages without consumer-specific prose, and a coding agent can use the same pages to choose and apply each public pattern area without inventing package APIs.

### Scope Boundaries

- Public library API and runtime behavior changes are outside this work.
- Separate translations are outside this phase; English is the only canonical language.

### Deferred to Follow-Up Work

- Build or package the Agent Skill after the canonical documentation is stable.
- Add content pages or integration code to the separate Nuxt website.
- Choose the synchronization, checkout, artifact, or package transport for downstream consumers.
- Decide whether a later package release should include canonical documents.
- Compile or type-check documentation examples beyond the structural validator and representative manual checks.
- Build an automated agent evaluation harness; this phase exercises AE3 manually.

### Dependencies and Assumptions

- The public API exported from `src/index.ts` is the authority for `exports` validation.
- The separate website repository currently has no content pages that constrain this contract.
- The current README is the migration baseline, while existing tests provide supporting evidence for documented behavior.

### Sources

- `README.md` for the existing manual and its writing voice.
- `src/index.ts` for the public package surface.
- `src/chainOfResponsibility/test/`, `src/command/test/`, and `src/invoker/test/` for executable behavior examples.
- `.github/workflows/ci.yml` and `package.json` for the current validation lifecycle.
- `.npmignore` for current package-content rules.

---

## Planning Contract

### Implementation Summary

The work starts by recording the current README as an immutable source baseline and inventorying its meaningful content before the README is edited. Canonical documents are then written against the authoring contract and checked by a read-only AST-based validator. The README is reduced only after every destination exists; CI and a package-content audit close the work.

### Key Technical Decisions

- **KTD1. Use a source-first coverage ledger as the migration control** (session-settled: user-approved — chosen over editing first and reconstructing coverage later: omissions remain auditable). Record baseline commit `5c433dac8421718a1f3b6108652275da02418649`, README blob `45f57ab27095e104281ab9e8f73ea747d06d2378`, and 905 source lines before editing the README; every meaningful source item receives a stable ledger row and final disposition. Supports R3, R4.
- **KTD2. Validate Markdown structurally rather than with regular expressions alone** (session-settled: user-approved — chosen over a lightweight heading grep: strict syntax and location-aware diagnostics require a parser). Parse GFM Markdown, YAML frontmatter, headings, code blocks, and links into an AST; reserve narrow source-line checks for syntax such as MDC directives that the parser otherwise treats as plain text. Supports R6-R9, R12, R13.
- **KTD3. Build a two-pass documentation index and link graph** (session-settled: user-approved — chosen over validating each file in isolation: reachability and cross-file correctness are part of the contract). First index canonical paths, metadata, headings, anchors, and outbound links; then validate cross-document uniqueness, exact-case targets, fragments, README entry links, reference inbound links, and global reachability. README links use absolute same-repository GitHub `main` URLs in this phase; version-specific URLs are deferred. Supports R2, R12, R13.
- **KTD4. Derive valid `exports` from TypeScript** (session-settled: user-approved — chosen over generated declarations or a handwritten allowlist: `src/index.ts` is the public source authority). Use the TypeScript compiler API on `src/index.ts`, including re-exports, so documentation follows the package's source-level public surface. Supports R4, R6, R13.
- **KTD5. Isolate documentation tooling as ESM while retaining the repository's existing test stack** (session-settled: user-approved — chosen over converting the package and Jest suite to ESM: the validator is the only ESM requirement). Implement the CLI in `.mjs`; exercise it as a black box from Jest so the current CommonJS package and `ts-jest` configuration remain intact. Supports R12-R14.
- **KTD6. Make repository and package boundaries explicit** (session-settled: user-approved — chosen over incidental environment and publish behavior: CI and release shape should be deterministic). Pin Node 22 and use `npm ci` in every CI job, add a dedicated documentation job, exclude repository-only documentation/tooling through `.npmignore`, and confirm the packed file list once during acceptance rather than creating a permanent package gate. Supports R14, R15.
- **KTD7. Use manual cold-context agent tasks as the behavioral acceptance gate** (session-settled: user-approved — chosen over building an evaluation harness before the Skill exists: three bounded scenarios provide sufficient first-phase evidence). Verify pattern selection and public API use for Chain, Command, and Invoker now; defer an automated agent evaluation harness until the Skill exists. Supports R1, R4, R5.

### High-Level Technical Design

These diagrams fix component responsibilities and validation flow, not internal function or class decomposition.

```mermaid
flowchart LR
    A[README baseline] --> B[Migration coverage ledger]
    B --> C[Canonical Markdown]
    E[Authoring contract] --> C
    E --> F[Documentation validator]
    G[src/index.ts] --> F
    C --> F
    C --> D[README landing page]
    D --> F
    F --> H[CI documentation job]
    C -. future source .-> I[Nuxt website]
    C -. future source .-> J[Agent Skill]
```

The validator owns structural guarantees, not editorial judgment. Semantic preservation is proved by the migration ledger and review; technical truth is checked against source/tests; natural language quality is checked through author review and the manual agent scenarios.

```mermaid
sequenceDiagram
    participant CLI as check-docs CLI
    participant Parser as Markdown/YAML parsers
    participant Index as Document index
    participant TS as TypeScript exports
    participant Rules as Cross-file rules
    CLI->>Parser: Parse canonical pages and README
    Parser->>Index: Add metadata, positions, headings, anchors, links
    CLI->>TS: Read public exports from src/index.ts
    Index->>Rules: Provide complete page and link graph
    TS->>Rules: Provide public export set
    Rules-->>CLI: Return all sorted diagnostics
    CLI-->>CLI: Set final exit code without writing files
```

### Output Structure

```text
.
├── AGENTS.md
├── README.md
├── docs/
│   ├── authoring.md
│   ├── guides/
│   │   ├── getting-started.md
│   │   ├── choosing-a-pattern.md
│   │   └── composing-patterns.md
│   ├── patterns/
│   │   ├── chain-of-responsibility.md
│   │   ├── command.md
│   │   └── invoker.md
│   ├── reference/
│   │   ├── invoker-tasks.md
│   │   ├── execution-strategies.md
│   │   └── operation-errors.md
│   ├── migration/
│   │   └── readme-coverage.md
│   └── plans/
│       └── 2026-09-04-1117-docs-documentation-content-contract-plan.md
├── scripts/
│   ├── check-docs.mjs
│   ├── check-docs.test.js
│   └── fixtures/docs-check/valid/
├── package.json
├── package-lock.json
├── .eslintrc.js
├── .npmignore
└── .github/workflows/ci.yml
```

Only `docs/guides/`, `docs/patterns/`, and `docs/reference/` are canonical content roots. `docs/authoring.md`, `docs/migration/`, and `docs/plans/` are repository service artifacts and are outside the page schema.

### Migration Ownership

The coverage ledger is more granular than this routing table. The table provides coarse routing guidance for source regions, not final per-entry destination assignments; individual ledger rows still split each region into facts, behaviors, caveats, and examples before any rewrite begins.

| README baseline region | Primary destination | Notes |
|---|---|---|
| Lines 1-14 | `README.md`, `docs/guides/getting-started.md` | Retain identity and purpose; expand installation and first-use guidance. |
| Lines 15-94 | `docs/patterns/chain-of-responsibility.md` | Construction, function steps, and `useChain`. |
| Lines 95-149 | `docs/guides/composing-patterns.md` | Chain merging and nesting. |
| Lines 150-239 | `docs/patterns/chain-of-responsibility.md` | Conditional chains, `elseChain`, and the eager-condition mistake. |
| Lines 240-266 | `docs/guides/composing-patterns.md` | Command used as a chain step. |
| Lines 267-427 | `docs/patterns/command.md` | Construction, conditions, `useCommand`, and custom properties. |
| Lines 428-461 | `docs/guides/composing-patterns.md` | Chain used as a command. |
| Lines 462-547 | `docs/patterns/invoker.md` | Construction and execution limits. |
| Lines 548-701 | `docs/reference/invoker-tasks.md` | Task states, limits, result, key, `useTask`, and task inspection. |
| Lines 702-864 | `docs/reference/execution-strategies.md` | Built-in and custom strategy behavior. |
| Lines 865-881 | `docs/patterns/invoker.md` | Parallel execution and concurrency behavior. |
| Lines 882-905 | `docs/reference/operation-errors.md` | Observable timeout and cancellation failures. |

`docs/guides/choosing-a-pattern.md` is new synthesis from the documented behaviors. It must present a short, rational choice among Chain, Command, and Invoker, explicitly including Invoker when commands need parallel execution, limits, retries, timeouts, or result strategies.

### Mandatory Accuracy Corrections

The migration preserves meaning but must not preserve known factual errors:

- Replace README references to `InvokerStrategies.all`, `InvokerStrategies.allSettled`, `InvokerStrategies.any`, and `InvokerStrategies.race` with the named root exports `all`, `allSettled`, `any`, and `race` evidenced by `src/index.ts`.
- Explain that direct `Command.execute()` does not enforce `canExecute`; the Chain and Invoker adapters consult it, and asynchronous conditions must be awaited. Remove the contradictory example whose `canExecute` returns `false` while its comment says execution occurs.
- Distinguish `useTask()` fields from Invoker defaults: the factory leaves `retries` and `timeout` undefined, while Invoker execution normalizes retries to at least one total attempt.
- Document the actual strategy return and rejection shapes: `all` rejects on failure, while `any` and `race` can resolve to scalar values rather than always returning arrays.
- Describe cancellation as task-record cancellation, not physical abortion of already-started underlying promises.
- Treat operation error classes and internal status enums as implementation details. The reference may document observable messages, details, and task state, but must not present those internal symbols as package-root imports.

### Validator Contract

The validator receives an optional `--root` directory and otherwise uses the repository root, independent of the caller's working directory. It must be read-only and collect all diagnostics before setting a failing exit code. Diagnostics use a stable `file:line:column [rule] message` form and are sorted by file, location, rule, and message.

The validation pipeline is:

1. Discover Markdown only under the three canonical roots; require the nine initial files but allow future valid pages.
2. Parse every page once with `unified`, `remark-parse`, `remark-gfm`, and `remark-frontmatter`; parse the single leading YAML document with `yaml` and retain node positions.
3. Index canonical paths, frontmatter, all headings, GitHub-compatible anchors, and inline/reference links before evaluating cross-file rules.
4. Enforce exact frontmatter keys: required non-empty `title`, `description`, `type`, and positive-integer `order`; optional unique non-empty `exports`; reject unknown keys and duplicate YAML keys. Match `type` to its directory and require `order` uniqueness within that directory only.
5. Require exactly one H1 equal to the trimmed `title`. Enforce the type-specific H2 sequence, including optional sections only in their declared slots; reject missing, duplicate, reordered, or unknown H2 sections. H3 and deeper headings remain author-controlled.
6. Require a language identifier on backtick and tilde fenced code blocks. Do not misclassify indented CommonMark code blocks as fences.
7. Define portability as CommonMark 0.31.2 plus GFM and YAML frontmatter. In canonical prose, reject raw HTML nodes; non-code lines beginning with MDC component/container forms such as `::name`, `::`, `:name[...]`, or `:name{...}`; and repository/site aliases such as root-relative, `~/`, or `@/` documentation paths. Do not claim to detect arbitrary renderer extensions.
8. Resolve cross-page canonical links as exact-case relative `.md` paths, allow same-page `#fragment` links, prevent repository escape, decode fragments, and compare fragments with anchors generated by a fresh `github-slugger` instance per file. Support repeated, formatted, Unicode, and percent-encoded headings. Leave external URLs untested.
9. Parse README links separately as graph roots. Require direct links to all three guides and all three pattern pages, recognize absolute same-repository GitHub `main` links as canonical targets, require each reference to have a direct inbound link from a guide or pattern, and require every canonical page to be reachable from README.
10. Build the public export set from `src/index.ts` with the TypeScript compiler API and require every frontmatter `exports` name to exist in that set, including names exposed through `export *`.

### Tooling and Repository Constraints

- Add ESM-compatible development dependencies: `unified@^11.0.5`, `remark-parse@^11.0.0`, `remark-gfm@^4.0.1`, `remark-frontmatter@^5.0.0`, `unist-util-visit@^5.1.0`, `mdast-util-to-string@^4.0.0`, `yaml@^2.9.0`, and `github-slugger@^2.0.0`.
- Keep `package.json` in its current CommonJS mode and keep the existing Jest/TypeScript setup. Add `docs:check` as `node scripts/check-docs.mjs` and `test:docs` as a coverage-disabled, run-in-band Jest invocation for `scripts/check-docs.test.js`; the ordinary Jest run may also discover the validator test.
- Change the `lint` package script so one `npm run lint` invocation checks `src/` and `scripts/`, including `.ts`, `.js`, and `.mjs` files. Add narrow JavaScript/ESM overrides that do not use the TypeScript project parser; do not weaken the existing `src/` rules.
- Do not add a package `engines` field in this work; Node 22 is a contributor/CI runtime decision, not a new consumer compatibility promise.
- Do not change `src/`, its tests, the generated `dist/` API, or runtime behavior to make documentation easier to write.
- Do not compile every fenced example in this phase. Validate structure automatically and verify representative examples against exports/tests manually.

### Sequencing and Dependencies

1. Complete U1 before changing README or writing destination prose; this freezes the audit baseline and authoring rules per KTD1.
2. U2 may proceed after U1 while U3-U5 author the content against the same contract.
3. U3, U4, and U5 may proceed independently after U1, but their cross-links must use the final paths in the Output Structure.
4. Complete U6 only after every destination page exists, so README links and ledger dispositions can be closed against real anchors.
5. Complete U7 after U2 and U6; only then can the repository-wide validator, CI configuration, package audit, and manual agent scenarios be treated as final evidence.

### Sources and Research

- Markdown processing: [unified parse API](https://github.com/unifiedjs/unified#processorparsefile), [remark-parse](https://github.com/remarkjs/remark/tree/main/packages/remark-parse), [remark-gfm](https://github.com/remarkjs/remark-gfm), [remark-frontmatter](https://github.com/remarkjs/remark-frontmatter), [mdast](https://github.com/syntax-tree/mdast), and [unist positions](https://github.com/syntax-tree/unist#position).
- Metadata and anchors: [YAML parser](https://eemeli.org/yaml/), [github-slugger](https://github.com/Flet/github-slugger), and [GitHub section-link behavior](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax#section-links).
- Public export inspection: [TypeScript Compiler API](https://github.com/microsoft/TypeScript/wiki/Using-the-Compiler-API).
- Tooling compatibility: [Jest 29 ESM guidance](https://jestjs.io/docs/29.7/ecmascript-modules) supports keeping the validator process boundary rather than converting the test suite.
- Packaging and CI: [npm pack](https://docs.npmjs.com/cli/v11/commands/npm-pack/), [npm lifecycle scripts](https://docs.npmjs.com/cli/v11/using-npm/scripts/), [npm package file inclusion](https://docs.npmjs.com/files/package.json/), [setup-node usage](https://github.com/actions/setup-node#usage), and [Node release status](https://nodejs.org/en/about/previous-releases).

---

## Implementation Units

### U1. Establish the Authoring Contract and Migration Baseline

**Goal:** Create the durable rules and source inventory that prevent content loss before migration starts.

**Requirements:** R3, R4, R6-R11; AE1, AE5.

**Dependencies:** None.

**Files:** `docs/authoring.md`, `docs/migration/readme-coverage.md`, `AGENTS.md`.

**Approach:**

1. Record the KTD1 commit, blob, and line-count baseline in the migration ledger before modifying `README.md`.
2. Inventory each meaningful fact, behavior, caveat, and example under a stable ID using source-only fields: source heading and baseline line span, content kind, and concise meaning. Do not assign destinations during this pass.
3. Review the source-only rows against the baseline README from top to bottom and confirm that the inventory is complete before adding any migration decisions.
4. Only after the source checkpoint passes, populate disposition (`move`, `rewrite`, or `merge`), destination file and anchor, merge target when applicable, code/test evidence, and initial verification state for every row. Treat the Migration Ownership table as coarse routing guidance rather than final per-entry assignment.
5. Define the common frontmatter and exact Pattern, Guide, and Reference templates from the Product Contract. Include canonical directory scope, filename/link rules, portability subset, README boundaries, `exports` rules, and a pre-review checklist.
6. Define natural technical English with representative before/after examples modeled on the current README: explain the problem before the API, use concrete behavior rather than promotional claims, keep examples close to their explanation, and state mistakes as cause and correction. Correct the source example when its facts are wrong; do not preserve awkward grammar for the sake of verbatim similarity.
7. Keep `AGENTS.md` minimal: route documentation work to `docs/authoring.md`, require the coverage ledger during README migration, and point contributors to the validation command without duplicating the contract.

**Test Scenarios:**

- A contributor can determine from `docs/authoring.md` whether a file is canonical and which template applies.
- A README fact that is merged with another explanation still has its own ledger row and an explicit merge target.
- Every README heading region in the Migration Ownership table contains at least one ledger entry, with finer rows wherever the region contains multiple facts or examples.
- Service documents remain explicitly outside the canonical page schema.

**Verification:**

- Run `git rev-parse 5c433dac8421718a1f3b6108652275da02418649:README.md` and require the recorded baseline blob `45f57ab27095e104281ab9e8f73ea747d06d2378`; then require `git hash-object README.md` to match that blob and `wc -l README.md` to report 905 before README changes begin.
- Review the ledger against the baseline README from top to bottom and reject any unaccounted heading-scoped content.
- After the source-only checkpoint, require every ledger row to have a disposition, destination file and anchor, applicable merge target, code/test evidence, and initial verification state before U1 completes.
- Run `git diff --check`.

### U2. Implement the Documentation Validator

**Goal:** Turn the authoring contract into deterministic, read-only local checks with broad failure coverage.

**Requirements:** R6-R8, R12-R14; AE4, AE5, AE7.

**Dependencies:** U1.

**Files:** `scripts/check-docs.mjs`, `scripts/check-docs.test.js`, `scripts/fixtures/docs-check/valid/**`, `package.json`, `package-lock.json`, `.eslintrc.js`.

**Approach:**

1. Add the dependencies and npm scripts named in Tooling and Repository Constraints, following KTD5.
2. Implement KTD2-KTD4 through `--root` path resolution, explicit canonical-root discovery, the two-pass index, stable diagnostics, and final `process.exitCode` handling described in the Validator Contract.
3. Keep rules independently named so one file can emit several actionable diagnostics in one run. Do not stop at the first invalid document, broken link, or export.
4. Build one complete minimal valid fixture repository, including all nine pages, README entry links, and a representative `src/index.ts`. Copy it to a temporary directory for each mutation test so repository content is never rewritten.
5. Exercise the CLI through `spawnSync` rather than importing the ESM module into Jest. Assert output text, ordering, and exit status as external behavior.

**Test Scenarios:**

- Accept one fully valid tree and allow the same `order` in different canonical directories.
- Reject missing, non-leading, multiple, malformed, or duplicate-key frontmatter; missing/unknown fields; wrong `type`; invalid `order`; duplicate order within one directory; invalid or duplicate `exports`; and missing required initial pages.
- Reject missing, duplicate, unknown, or reordered H2 sections; misplaced optional sections; multiple H1s; and an H1 that differs from `title`.
- Reject untagged backtick and tilde fences while accepting tagged fences and indented code blocks.
- Reject raw HTML, supported MDC/MDX directive lines, and root/site-alias documentation paths outside code.
- Validate inline links, reference definitions, and links inside GFM tables; reject missing, wrong-case, escaping, or invalid-fragment targets.
- Accept anchors derived from duplicate, formatted, Unicode, and percent-encoded headings; reject a fragment that does not match GitHub slugging.
- Reject a missing direct README link to any primary page, a reference without primary inbound links, and any canonical orphan.
- Accept valid named and `export *` public exports; reject internal or misspelled names.
- Ignore `docs/authoring.md`, `docs/migration/`, and `docs/plans/` as canonical pages.
- Aggregate multiple errors in stable order, return nonzero on failure, return zero on success, and leave fixture hashes unchanged.

**Verification:**

- Run `npm run test:docs`.
- Run `npx eslint scripts`.
- Run `git diff --check`.

### U3. Write the Guides

**Goal:** Give readers a clear starting point, a rational pattern-selection path, and practical composition guidance.

**Requirements:** R1, R3-R9; AE1-AE3, AE7.

**Dependencies:** U1.

**Files:** `docs/guides/getting-started.md`, `docs/guides/choosing-a-pattern.md`, `docs/guides/composing-patterns.md`, `docs/migration/readme-coverage.md`.

**Approach:**

1. Write `getting-started.md` around installation, imports from the package root, one small first use, and links into selection and pattern pages. Keep it complementary to the README rather than a copy.
2. Write `choosing-a-pattern.md` as a concise problem-to-pattern decision guide: Chain for ordered/contextual pipelines, Command for operations that need an object lifecycle or composition, and Invoker for executing command workloads with concurrency, retries, timeouts, task inspection, or result strategies. Include short reasons to avoid each abstraction and name legitimate combinations.
3. Move chain merging/nesting, Command-as-step, and Chain-as-command explanations into `composing-patterns.md`. Preserve the current progressive explanatory style and examples while correcting imports and terminology.
4. Use the Guide H2 sequence exactly and add cross-links to all three pattern pages and relevant references. Mark ledger rows only after their meaning appears at a concrete destination anchor.

**Test Scenarios:**

- A reader with a plain Markdown renderer can install the package, choose among all three areas, and identify Invoker as the option for constrained parallel execution.
- The selection guide distinguishes using one pattern from composing patterns and includes short “do not use” guidance.
- Every migrated composition example has a ledger destination and uses package-root public names.

**Verification:**

- Compare the three guide files with their assigned ledger rows and evidence links.
- After U2 is available, run `npm run docs:check`; during parallel work, treat failures caused only by not-yet-created U4/U5/U6 files as expected, but resolve every diagnostic owned by U3.
- Run `git diff --check`.

### U4. Write the Chain and Command Pattern Pages

**Goal:** Preserve and clarify the two core pattern tutorials, including conditional behavior and their known misuse cases.

**Requirements:** R1, R3-R9; AE1-AE4, AE7.

**Dependencies:** U1.

**Files:** `docs/patterns/chain-of-responsibility.md`, `docs/patterns/command.md`, `docs/migration/readme-coverage.md`.

**Approach:**

1. Migrate Chain construction, function steps, `useChain`, conditions, `elseChain`, and the eager-condition warning into the Pattern template. Keep composition detail in the guide and link to it rather than duplicating the full explanation.
2. Make the conditional example explicitly function-valued when it depends on context changed by an earlier step. Explain why a precomputed boolean observes stale state.
3. Migrate Command construction, `useCommand`, command properties, conditions, and behavior into the Command page. Explain the direct-execution versus adapter-enforced `canExecute` distinction from Mandatory Accuracy Corrections.
4. Populate `exports` only with verified public names from `src/index.ts`; support claims with the cited Chain and Command tests. Preserve the current human cadence: context, example, then behavior or warning.
5. Update all assigned ledger rows with final anchors and verification evidence.

**Test Scenarios:**

- A conditional Chain example changes context in an earlier step and evaluates the later condition at execution time; its `elseChain` path is clear.
- A Command example does not claim that `execute()` itself evaluates `canExecute`.
- Every API name in frontmatter and prose is publicly importable or clearly labeled as a conceptual/internal detail rather than an import.
- Both pages follow the Pattern H2 sequence and link to choosing/composition guidance.

**Verification:**

- Check Chain claims against `src/chainOfResponsibility/test/useChain.Condition.test.ts`, `ConditionalChainOfResponsibility.test.ts`, and `ElseChainOfResponsibilityStep.test.ts`.
- Check Command and composition claims against `src/command/test/useCommand.test.ts` and `src/index.ts`.
- After U2 is available, run `npm run docs:check` and resolve every diagnostic owned by U4.
- Run `git diff --check`.

### U5. Write the Invoker Pattern and Reference Pages

**Goal:** Split the largest operational area into one readable pattern page and three focused references without losing task, strategy, or error behavior.

**Requirements:** R1, R3-R9; AE1-AE4, AE7.

**Dependencies:** U1.

**Files:** `docs/patterns/invoker.md`, `docs/reference/invoker-tasks.md`, `docs/reference/execution-strategies.md`, `docs/reference/operation-errors.md`, `docs/migration/readme-coverage.md`.

**Approach:**

1. Keep Invoker construction, parallel execution, execution-wide limits, and the route to deeper references in the Pattern page.
2. Move task status, per-task limits, results, keys, `useTask`, and task retrieval to `invoker-tasks.md`. State factory values and effective Invoker defaults separately.
3. Move `all`, `allSettled`, `any`, `race`, and custom strategy behavior to `execution-strategies.md`; use package-root named imports and document actual return/rejection behavior from tests.
4. Move timeout and cancellation outcomes to `operation-errors.md`. Describe observable messages/details/statuses without exposing internal error classes or status enums as public imports, and explain the limit of cancellation.
5. Use the exact Pattern/Reference templates, connect every reference directly from Invoker or a relevant guide, and close all assigned ledger rows against final anchors.

**Test Scenarios:**

- A reader can construct an Invoker, cap concurrency at two, and understand when to add retries, timeout, or a strategy.
- Task docs distinguish undefined factory fields from the Invoker's minimum one-attempt execution behavior.
- Strategy docs distinguish array and scalar results and accurately identify rejection behavior.
- Error docs do not promise physical promise cancellation or importable internal error/status symbols.
- Each reference has a direct inbound link from a guide or pattern page.

**Verification:**

- Check concurrency and construction against `src/invoker/test/Invoker.execute.test.ts`.
- Check task/limit behavior against `Invoker.retries.test.ts`, `Invoker.timeout.test.ts`, `Invoker.taskStatus.test.ts`, and `useTask.test.ts`; check strategies against their `src/invoker/test/strategy/` files; check cancellation/errors against `src/invoker/test/Parallel.test.ts`.
- After U2 is available, run `npm run docs:check` and resolve every diagnostic owned by U5.
- Run `git diff --check`.

### U6. Rebuild the README as the Landing Page and Close Migration Coverage

**Goal:** Provide a fast, useful package entry point while proving that the old manual's substance remains available in canonical docs.

**Requirements:** R1-R5, R9; AE1-AE3, AE6.

**Dependencies:** U3, U4, U5.

**Files:** `README.md`, `docs/migration/readme-coverage.md`.

**Approach:**

1. Structure the README as package identity and concise value, installation, a short Command-to-Invoker quick start, a smaller Conditional Chain example, a rational three-row pattern choice table, complete primary documentation navigation, and license.
2. In the primary example, create asynchronous commands with `useCommand`, pass them to `Invoker`, apply `.limit({ concurrent: 2 })`, and call `.parallel()`. Keep the outcome concrete and the explanation short.
3. In the Conditional Chain example, use `useChain` with function-valued `canExecute` and `elseChain`; show execution-time choice without reproducing the complete Chain tutorial.
4. Following KTD3, link directly to all three guides and all three pattern pages with absolute `https://github.com/webquarx/design-patterns/blob/main/docs/...` URLs so npm rendering works while docs are excluded from the package. Let those pages provide relative routes to references.
5. Avoid SEO keyword lists, agent prompts, and a second copy of the manual. Use accurate domain terms naturally in the opening, pattern table, examples, and link labels so humans and retrieval systems can identify the package.
6. Audit every ledger row after the rewrite. Mark it verified only when the destination preserves its meaning and passes the cited API/test check; resolve merges explicitly and leave no pending or dropped rows.

**Test Scenarios:**

- A first-time reader can understand the package, install it, choose Chain/Command/Invoker, and reach all six primary pages within one README scan.
- The main example demonstrates a credible reason to combine Command and Invoker; the second example demonstrates Conditional Chain without competing for equal space.
- README links work from npm/GitHub contexts despite canonical docs being absent from the packed package.
- The ledger has no unassigned, pending, or unverified meaningful source item.

**Verification:**

- Run `npm run docs:check` after U2 is available.
- Review `docs/migration/readme-coverage.md` source-first against the immutable README baseline, then destination-first against every new page.
- Check every README import against `src/index.ts` and its behavior against the relevant tests.
- Run `git diff --check`.

### U7. Wire CI, Protect the Package Boundary, and Run Acceptance

**Goal:** Make documentation rules enforceable for contributors and demonstrate that repository-only content does not alter the published package.

**Requirements:** R12-R15; AE2-AE8.

**Dependencies:** U2, U6.

**Files:** `.github/workflows/ci.yml`, `.npmignore`, and any final corrections in documentation/tooling files owned by U1-U6.

**Approach:**

1. Following KTD6, retain the existing CI action versions, set `node-version: 22` in lint, test, and documentation jobs, and replace `npm i` with `npm ci`.
2. Add a parallel documentation job that runs `npm run docs:check` and `npm run test:docs`. Keep the existing lint, unit test, coverage upload, and runtime behavior gates intact.
3. Add root-scoped `.npmignore` entries for `/docs/`, `/scripts/`, and `/AGENTS.md`. Do not exclude `README.md`, `LICENSE`, package metadata, or built `dist/` outputs.
4. Build once, then inspect `npm pack --dry-run --ignore-scripts --json`. Confirm expected distributable files are present and repository-only docs, tooling, sources, tests, CI files, and agent instructions are absent. Do not add this audit as a permanent CI gate in this phase.
5. Following KTD7, run the three cold-context manual agent scenarios from the Verification Contract and record pass/fail evidence in the implementation handoff or PR notes rather than adding a tracked evaluation harness.

**Test Scenarios:**

- CI installs deterministically and fails its documentation job for a validator error while preserving independent lint/test feedback.
- The dry-run package includes README, LICENSE, `package.json`, and expected `dist/` artifacts, and excludes `docs/`, `scripts/`, `AGENTS.md`, `src/`, tests, coverage, and CI configuration.
- A fresh agent follows README navigation and solves the Chain, Command, and Invoker tasks using only public root exports and documented behavior.

**Verification:**

- Run `npm ci` in a clean dependency state when practical, then `npm run lint`, `npm run test`, `npm run test:docs`, `npm run docs:check`, and `npm run build`.
- Run `npm pack --dry-run --ignore-scripts --json` after the build and inspect the returned file list against the stated allow/deny expectations.
- Inspect `.github/workflows/ci.yml` to confirm Node 22 and `npm ci` appear in all three jobs.
- Run `git diff --check` and `git status --short`; remove abandoned experiments and generated package archives before handoff.

---

## Verification Contract

### Automated Gates

Run from the repository root on Node 22:

1. `npm run lint` — existing TypeScript plus new documentation scripts satisfy repository lint rules.
2. `npm run test` — existing library behavior remains green and the validator's black-box tests do not regress it.
3. `npm run test:docs` — focused validator fixture matrix passes without coverage noise.
4. `npm run docs:check` — the complete canonical set, README graph, anchors, frontmatter, templates, portability rules, and public exports pass.
5. `npm run build` — no documentation/tooling change breaks package generation.
6. `npm pack --dry-run --ignore-scripts --json` — one-time release-shape acceptance confirms package inclusions and exclusions.
7. `git diff --check` — no whitespace errors remain.

`release:validate` does not exist in this repository and is not added by this plan.

### Migration Audit

- Confirm the ledger baseline metadata exactly matches KTD1.
- Read the baseline README in source order and verify every meaningful item has one ledger row before relying on destination review.
- Read the destinations and verify every ledger row's anchor, disposition, merge target, and evidence.
- Require zero `pending`, `unassigned`, `dropped`, or unverified rows.
- Spot-check each pattern area against `src/index.ts` and its named tests, with every Mandatory Accuracy Correction explicitly represented.

### Manual Agent Acceptance

Use a fresh agent context for each task. Give it the repository README as the entry point and allow it to follow canonical documentation links; do not supply implementation hints beyond the task. During pre-merge exercises, resolve recognized same-repository GitHub `main` documentation URLs to their corresponding local working-tree Markdown files using the same mapping as the validator.

1. **Conditional Chain:** An earlier step changes context; route the later step through a condition with a fallback. Passing behavior uses `useChain`, a function-valued `canExecute`, and `elseChain`, and does not precompute the condition.
2. **Guarded Command:** Model an operation with `useCommand` and a guard. Passing behavior uses public imports, passes execution arguments correctly, and does not claim direct `execute()` invokes `canExecute`.
3. **Constrained parallel work:** Run several asynchronous commands with at most two active at once. Passing behavior uses `useCommand`, `Invoker`, `.limit({ concurrent: 2 })`, and `.parallel()` rather than inventing a parallel executor.

For every task, record whether the agent selected the documented pattern, used only names exported from `src/index.ts`, matched test-evidenced behavior, avoided the relevant Common mistakes, and cited or navigated to the appropriate canonical page. All three tasks must pass before handoff; an automated score or benchmark harness is not required.

### Review Gates

- **Editorial:** Prose remains recognizably close to the current README's explanatory, example-led voice and avoids generated-sounding repetition, keyword stuffing, and agent-addressed instructions.
- **Content:** README remains useful on its own while canonical pages contain the full operational detail and no page is orphaned.
- **Technical:** Representative examples and claims agree with package-root exports and existing tests; the six Mandatory Accuracy Corrections are present.
- **Scope:** No website, Skill, public API, runtime behavior, full example compiler, automated agent harness, or npm publication expansion enters the diff.

---

## Definition of Done

- U1 is complete when the authoring contract, minimal agent routing, and immutable baseline metadata exist; the source inventory has passed its completeness checkpoint; and every ledger row then has its disposition, destination file and anchor, applicable merge target, code/test evidence, and initial verification state populated before README edits.
- U2 is complete when the validator and its mutation-based black-box tests enforce the complete Validator Contract, report all failures deterministically, and never modify checked content.
- U3 is complete when all three Guide pages follow their template, cover onboarding/selection/composition, and close their migration rows with accurate public links.
- U4 is complete when Chain and Command pages preserve their source material, explain conditions accurately, follow the Pattern template, and close their migration rows.
- U5 is complete when Invoker and its three references preserve task/strategy/error material, implement every accuracy correction, follow their templates, and close their migration rows.
- U6 is complete when README works as a concise npm/GitHub landing page, contains the two agreed examples, directly reaches all six primary pages, and the coverage ledger has no unresolved rows.
- U7 is complete when Node 22 CI runs deterministic lint/test/docs jobs, the dry-run package boundary is correct, and all three manual agent scenarios pass.
- Global completion requires every automated gate and review gate in the Verification Contract to pass, no public API/runtime change, no accidental packed docs/tooling, and no abandoned or experimental files left in the diff.
