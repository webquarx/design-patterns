# Documentation Authoring Contract

This contract governs canonical documentation for `@webquarx/design-patterns`. Canonical pages are written for developers first and must remain useful as standalone Markdown. Website presentation, Agent Skill packaging, and npm publication of these pages are outside this contract.

## Canonical scope

Only Markdown files directly or recursively contained in these directories are canonical content pages:

- `docs/guides/`
- `docs/patterns/`
- `docs/reference/`

The initial canonical set is:

- `docs/guides/getting-started.md`
- `docs/guides/choosing-a-pattern.md`
- `docs/guides/composing-patterns.md`
- `docs/patterns/chain-of-responsibility.md`
- `docs/patterns/command.md`
- `docs/patterns/invoker.md`
- `docs/reference/invoker-tasks.md`
- `docs/reference/execution-strategies.md`
- `docs/reference/operation-errors.md`

Repository service documents are not canonical content pages. In particular, `docs/authoring.md`, everything under `docs/migration/`, and everything under `docs/plans/` do not receive canonical page frontmatter or a Guide, Pattern, or Reference template. The same exclusion applies to future planning, migration, evaluation, or contributor-service documents outside the three canonical roots.

Canonical content pages remain repository-only in this phase and must stay out of the npm package. `README.md` remains part of the package.

Use lowercase kebab-case filenames ending in `.md`. A page's type is determined by its directory, not by its subject or filename.

## Frontmatter

Every canonical page starts at line 1 with exactly one YAML frontmatter document. The only allowed keys are `title`, `description`, `type`, `order`, and `exports`. Do not repeat a YAML key.

The required keys are:

- `title`: a non-empty string. Its trimmed value must exactly equal the page H1.
- `description`: a non-empty, plain-language summary of the page.
- `type`: exactly `guide`, `pattern`, or `reference`, as required by the directory mapping below.
- `order`: a positive integer. It must be unique among all canonical pages in the same canonical content directory. The uniqueness scopes are `docs/guides/`, `docs/patterns/`, and `docs/reference/`; the same number may appear once in each directory.

`exports` is optional. When present, it must be a non-empty YAML sequence of unique, non-empty public names exported from `src/index.ts`. Use it only when the page directly documents those package exports. Do not add internal implementation names merely because the prose mentions their observable behavior.

The directory and type mapping is exact:

| Directory | Required `type` |
|---|---|
| `docs/guides/` | `guide` |
| `docs/patterns/` | `pattern` |
| `docs/reference/` | `reference` |

A Pattern page that documents public exports can begin like this:

```yaml
---
title: Command
description: Encapsulate an operation and its state in an executable object.
type: pattern
order: 2
exports:
  - Command
  - useCommand
---
```

## Headings and templates

Every canonical page has exactly one H1. It follows the frontmatter, and its text must exactly match the trimmed `title`. Do not use another H1 anywhere in the page.

H2 headings are the structural contract. Use the headings below exactly, with the same capitalization and order. Do not omit a required H2, repeat one, add another H2, or move an optional H2 outside its declared position. H3 and deeper headings are author-controlled and may organize material inside an allowed H2.

Pattern pages use this sequence:

1. `Overview`
2. `When to use`
3. `When not to use`
4. `Quick start`
5. `API`
6. `Behavior`
7. `Composition` for the initial Command, Chain of Responsibility, and Invoker pages; optional for future Pattern pages
8. Optional `Advanced usage`
9. `Common mistakes`
10. `Related documentation`

If present, `Composition` must follow `Behavior`. If present, `Advanced usage` must follow `Composition`, or `Behavior` when `Composition` is absent. `Common mistakes` follows the last present optional section, or `Behavior` when both are absent.

Guide pages use this sequence, with no optional H2 sections:

1. `Goal`
2. `Prerequisites`
3. `Workflow`
4. `Examples`
5. `Common mistakes`
6. `Next steps`

Reference pages use this sequence:

1. `Overview`
2. `Definitions`
3. `Behavior`
4. `Examples`
5. Optional `Edge cases`
6. `Related documentation`

If present, `Edge cases` must occur between `Examples` and `Related documentation`.

### Pattern teaching sequence

The Pattern template defines where information belongs, but the page must also teach the pattern from its smallest useful form to its more demanding applications. Follow this progression: first-success preview, decision boundary, primary benefit, core features, composition preview, and advanced details.

Write for a developer who understands basic TypeScript and Promises but does not already know the pattern's GoF roles or this package's API. In `Overview` and the first `Quick start` step, define any unavoidable pattern term when it first appears instead of relying on prior design-pattern knowledge.

- `Overview` begins with a plain-language definition and includes exactly one fenced code preview. The preview shows the smallest recognizable successful use of the pattern and an observable result in no more than 12 non-blank code lines. Keep optional configuration, secondary features, composition, and caveats out of this example. After the preview, end the section with one short paragraph explaining the value that the result demonstrates.
- `When to use` and `When not to use` establish the decision boundary without teaching the API again.
- `Quick start` continues from the preview instead of repeating it. Lead the reader to the pattern's primary practical benefit. When the library removes ordinary boilerplate, show the ordinary form immediately before the simpler library form so the benefit is visible rather than merely claimed.
- `API` is a compact map of public entry points. Do not interrupt the learning sequence with exhaustive signatures, implementation details, or examples already shown nearby.
- `Behavior` introduces core features in the order a new user is likely to need them. An ordinary standalone creation path or a feature central to the pattern's value belongs here or in `Quick start`, even when its TypeScript syntax requires explanation. Composition adapters and uncommon overloads may remain in `Composition` or `Advanced usage`. Introduce each feature with the need it solves, keep its example focused on the new behavior, and state the observable result.
- `Composition` is a preview, not the complete integration guide. Use one flat unordered list of one to three concrete possibilities, ordered from the most approachable or common case to the more involved case. Every item names the patterns being combined and the practical outcome that combination enables. Follow the list with exactly one focused fenced code preview of the most approachable combination. Omit the full multi-pattern tutorial, and make the final visible paragraph a direct link to [Composing patterns](guides/composing-patterns.md). The initial Command, Chain of Responsibility, and Invoker pages require this section because they document real interoperability; a future Pattern page may omit it.
- `Advanced usage` is reserved for optional combinations, complex typing, merge or override behavior, and less common variants. Do not place the primary benefit or an ordinary public creation path here.
- `Common mistakes` follows the feature that the reader could misuse. Keep the detailed cause and correction here instead of burdening the first example with defensive explanation.
- `Related documentation` names a useful next step and explains why to follow it. Do not end with an unqualified list of links.

This progression controls disclosure, not document size. A straightforward pattern can satisfy a section in one paragraph, while a feature-rich pattern can use H3 headings to build a longer feature ladder inside `Behavior`.

### Structural validation and editorial review

Automated Pattern teaching checks apply only to canonical pages whose resolved type is `pattern`; Guide and Reference validation does not inherit these rules. The validator reads root-level H2 section boundaries from the Markdown tree and checks only objective structure: Overview preview count, fenced form, and line budget; required initial Composition sections; Composition list shape and size; the single preview's position after that list; and the final direct link resolving to `docs/guides/composing-patterns.md`.

Meaning remains an editorial responsibility. Review whether the definition is plain, the first success and its result are understandable, Quick start exposes the primary benefit without restarting, each Composition item names real patterns and a practical payoff, examples are approachable and accurate, features appear in a useful order, and the prose retains a natural problem-example-result cadence. Do not encode these judgments as keyword rules.

## Portable Markdown

Canonical pages use CommonMark 0.31.2 plus GitHub Flavored Markdown and YAML frontmatter. Write syntax that remains meaningful when the file is rendered on GitHub or read directly.

- Do not use raw HTML.
- Do not use Nuxt, MDC, Vue, website-component, or Agent Skill directives. This includes non-code lines beginning with forms such as `::name`, `::`, `:name[...]`, or `:name{...}`.
- Do not use renderer-specific documentation aliases such as root-relative paths, `~/`, or `@/`.
- Use ordinary Markdown headings, paragraphs, lists, tables, blockquotes, links, and fenced code blocks.
- Give every backtick or tilde fenced code block a language identifier such as `typescript`, `javascript`, `yaml`, `json`, `bash`, `text`, or `mermaid`.
- Use single backticks for inline code. Triple backticks belong only to fenced code blocks.

## Links and anchors

Link canonical pages with exact-case relative paths that include the `.md` extension. Resolve the path from the source file and keep it within the repository. For example, a Pattern page links to a Reference page as `[Invoker tasks](../reference/invoker-tasks.md)`.

Use `#fragment` for a heading on the same page. For another canonical page, append the fragment to its relative `.md` path, as in `[Task limits](../reference/invoker-tasks.md#behavior)`. Fragments must match GitHub-style heading anchors, including repeated-heading suffixes and percent encoding where applicable. Prefer stable, descriptive H2 or H3 text over manually constructed or consumer-specific anchors.

External `https://` links are allowed when they provide primary supporting material. Do not substitute a website route for a repository-relative canonical link.

The README is the graph root and follows a separate link rule during this migration. In the repository, its links to canonical pages use absolute same-repository GitHub URLs pinned to the `main` path. Before publishing a package, the release workflow must make those links in the packaged README point to that package version's Git release tag and verify that no canonical-page link still targets `main`. The README must link directly to every Guide and Pattern page. Each Reference page must have a direct inbound link from at least one relevant Guide or Pattern page, and every canonical page must be reachable from the README through those links.

## Public API examples

Treat `src/index.ts` as the authority for package-root exports. Import documented public names from `@webquarx/design-patterns`; do not teach deep imports or present internal source symbols as public API. Keep `exports` frontmatter consistent with the names the page actually documents.

Before publishing an API claim or example, compare it with `src/index.ts` and the nearest behavior tests. In particular:

- Use named root exports `all`, `allSettled`, `any`, and `race`, not `InvokerStrategies.*` in consumer examples.
- Do not claim that calling `Command.execute()` directly enforces `canExecute`. Chain and Invoker adapters consult the guard, and asynchronous guards must be awaited.
- State `useTask` factory values separately from Invoker execution defaults. The factory can leave `retries` and `timeout` undefined; Invoker execution normalizes retries to at least one total attempt.
- Describe strategy result shapes precisely. `all` rejects on failure, while `any` and `race` may resolve a scalar value.
- Describe cancellation as cancellation of the task record. Do not claim it physically aborts an already-started underlying promise.
- Operation error classes and internal status enums are implementation details. Document observable messages, details, and task states without showing those symbols as package-root imports.

Automated compilation of every example is not part of this documentation phase, so focused source and test review is required.

## README boundary

`README.md` is the package landing page, not a canonical content page. It does not use canonical frontmatter or one of the three H2 templates. It remains published with the npm package and useful without following a link.

The README must retain the package identity and purpose, installation, a concise explanation of the three pattern areas, and direct links to every Guide and Pattern page. Its primary quick start uses Command and Invoker to run asynchronous commands in parallel with a concurrency limit. A shorter Conditional Chain example follows and uses `useChain`, a function-valued `canExecute`, and `elseChain`.

Detailed construction variants, operational reference material, edge cases, and extended examples belong in canonical pages. Summarize them in the README and link to the owning page instead of maintaining a second copy. During the migration, do not remove or substantially rewrite README guidance until its row in `docs/migration/readme-coverage.md` has a destination, evidence, and verification state. When prose combines several source items, preserve every stable row and record the explicit merge target.

Keep the immutable baseline's README heading fragments reachable. When a heading moves out of the README, place an empty named anchor such as `<a name="allsettled-strategy"></a>` immediately before the navigation entry for its owning topic. Use the existing lowercase kebab-case fragment, keep names unique, and keep the complete empty tag on one line. These compatibility anchors are allowed only in the README; canonical pages still prohibit raw HTML. A legacy link reaches the navigation entry, where the reader follows the link to the detailed page.

Reference entries should explain when to follow the link and use relevant public names naturally, such as inspecting task records with `useTask` or retaining errors with `allSettled`. The documentation check validates README links to canonical files and their fragments, and indexes headings and empty compatibility anchors outside code and comments. The documentation tests exercise all baseline README fragments. Review meaning and search terminology editorially rather than adding keyword-frequency rules.

## Editorial style

Use the immutable pre-migration README baseline identified in `docs/migration/readme-coverage.md` as the source for the documentation's human cadence: introduce the problem, show a nearby example, then explain the resulting behavior or warning. Treat `docs/patterns/command.md` as the living example of how that cadence supports the Pattern teaching sequence. Improve grammar and technical accuracy without turning the prose into a generic reference catalog.

- Explain why a reader needs a pattern or feature before listing its API.
- Prefer concrete behavior over promotional claims. State what starts, waits, resolves, rejects, retries, or changes.
- Keep an example next to the explanation it supports. Introduce the important result before the code and explain non-obvious behavior after it.
- Write a common mistake as cause and correction: name what goes wrong, why it happens, and the safer form.
- Use natural technical English, short paragraphs, and terms already used by the package.
- Correct awkward grammar and factual errors. Semantic preservation does not require verbatim wording.
- Avoid keyword stuffing, repetitive summaries, sales language, and instructions addressed to coding agents.

These examples show how to preserve the source voice while improving it.

Before, the README says:

> Light-weight library for simple using design patterns for JavaScript and TypeScript projects.

After:

> A lightweight library for using design patterns in JavaScript and TypeScript projects.

Before, construction begins with an API count:

> There are two ways to construct a chain.

After, introduce the reason before the variant:

> Use explicit `setNext` calls when you need direct control over individual step instances. When you already have an ordered list of steps, pass it to `ChainOfResponsibility` and let the constructor link them.

Before, the conditional-chain warning takes several sentences to reveal its cause. A clearer cause-and-correction form is:

> Do not pass a boolean computed before the chain runs when an earlier step can change the context. That boolean is already stale when the conditional step is reached. Pass `canExecute: (context) => context.canExecute` so the condition reads the current value during execution.

Before, strategy examples use `InvokerStrategies.all` even though that object is not a package-root export. Correct the public API while keeping the example close to its explanation:

```typescript
import { all, Invoker } from '@webquarx/design-patterns';

const values = await new Invoker(commands)
    .strategy(all)
    .parallel();
```

## Author checklist

Before review, confirm all of the following:

- The file is inside one of the three canonical roots, or is intentionally treated as a service document outside the page schema.
- The filename is lowercase kebab-case with a `.md` extension.
- Frontmatter contains only the allowed keys, includes every required key, maps `type` to the directory, and uses an `order` unique within that directory.
- Any `exports` entry is unique, documented on the page, and exported from `src/index.ts`.
- There is exactly one H1, it equals `title`, and the H2 sequence exactly matches the page type, including optional-section positions.
- Markdown uses only the portable subset, every fenced block has a language, and inline code uses single backticks.
- Canonical links are exact-case relative `.md` paths with valid anchors and do not escape the repository.
- Examples import from the package root and representative behavior has been checked against source and tests.
- Pattern prose follows the teaching sequence: one successful Overview preview within the 12-line budget, primary benefit in Quick start, core features in Behavior, a structurally complete composition preview when present, and genuinely advanced details only in Advanced usage.
- After reading `Overview` and the first `Quick start` step, a developer new to the pattern can state the problem it solves, the observable result, and its primary practical benefit without reading `API` or `Behavior`.
- Each initial Pattern page includes Composition; every Composition uses a flat one-to-three-item list, one focused fenced preview after it, and a final direct link to `docs/guides/composing-patterns.md`.
- Editorial review confirms the Overview definition and result, practical benefit, Composition names and payoffs, feature order, and natural prose rather than relying on validator keywords.
- Prose explains the problem before the API, keeps examples near explanations, and states mistakes as cause plus correction.
- README migration rows retain their stable IDs and have an explicit merge target when content is combined.
- `npm run docs:check` passes when the validator is available, and `git diff --check` reports no whitespace errors.
