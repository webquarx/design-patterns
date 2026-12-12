---
title: Beginner-First Pattern Documentation - Plan
type: docs
date: 2026-09-05
topic: pattern-teaching-sequence
artifact_contract: ce-unified-plan/v1
artifact_readiness: implementation-ready
product_contract_source: ce-plan-bootstrap
execution: code
---

# Beginner-First Pattern Documentation - Plan

## Goal Capsule

- **Objective:** A first-time developer can learn each library pattern from a minimal successful use through its main benefit, core features, and one meaningful composition path without losing existing guidance.
- **Means:** Refine the Pattern authoring contract, finish the Command pilot, apply the same teaching sequence to Chain of Responsibility and Invoker, and enforce objective section structure in the documentation validator (KTD1-KTD5).
- **Product authority:** Canonical Pattern pages own the explanation, while the immutable README ledger and a new current-page inventory protect migrated and later-added guidance.
- **Execution profile:** Repository-local documentation and validator work only; package API and runtime behavior remain unchanged.
- **Tail ownership:** Implementation includes source/test verification, dual-baseline coverage review, validator fixtures and tests, cold-context editorial review, and repository quality gates.
- **Open blockers:** None.

---

## Product Contract

### Summary

Apply the beginner-first teaching pattern established in the current Command draft to all three Pattern pages.
Each page should reveal one small success first, then explain the decision boundary, practical benefit, core behavior, composition opportunity, advanced behavior, mistakes, and useful next steps.
Keep the prose natural and preserve every stable fact from both the original README and the current canonical pages.

### Problem Frame

The first documentation migration successfully moved the 905-line README into canonical Markdown, but its Pattern pages still read at different levels of difficulty.
The current Command draft lowers the entry barrier by starting with the smallest recognizable example and building toward features.
Chain of Responsibility and Invoker still open with reference-style prose, and their API sections interrupt the teaching sequence with detail that belongs later.

The current Composition treatment also stops one step too early.
A list can name combinations, but a new reader needs one small code preview to understand that the integration is real and worth following into the full guide.
At the same time, a complete multi-pattern tutorial would overload the Pattern page and duplicate `docs/guides/composing-patterns.md`.

### Key Decisions

- **Teach from first success to advanced behavior** (session-settled: user-directed - chosen over reference-first prose: the Pattern page must remain approachable to a developer who does not yet know the abstraction). Governs R1-R3, R6-R8.
- **Keep the structural contract strict** (session-settled: user-approved - chosen over free-form section contents: predictable disclosure helps both human readers and future agent consumers). Governs R2-R5, R13-R15.
- **Use a bounded Composition preview** (session-settled: user-directed - chosen over a link-only list or a full tutorial: one small integration example should create motivation without replacing the Guide). Governs R4-R8.
- **Preserve information and the current human voice** (session-settled: user-directed - chosen over aggressive shortening or synthetic reference prose: the rewrite may reorder and clarify content but must not discard it). Governs R6-R12.
- **Limit this rollout to Pattern documentation and its enforcement** (session-settled: user-approved - chosen over changing every canonical page or building downstream consumers now: Command, Chain, and Invoker are the active teaching-sequence scope). Governs R4, R6-R8, R12-R15.

### Actors

- A1. A first-time library user needs a low-friction path from a working example to a correct pattern choice.
- A2. A returning user needs precise behavior, caveats, and advanced features without searching the old README.
- A3. A human or agent documentation author needs explicit placement rules and fast structural feedback.
- A4. Future website and Agent Skill builders need portable, predictable source documents, but do not participate in this implementation.

### Requirements

**Teaching sequence**

- R1. Each of the three initial Pattern pages must progress from a first-success preview through decision boundaries, primary benefit, core behavior, composition, advanced behavior, mistakes, and a qualified next step.
- R2. `Overview` must begin with a plain-language definition, contain exactly one fenced code preview with at most 12 nonblank code lines, show an observable result, and finish with a short explanation of the value demonstrated.
- R3. `Quick start` must continue rather than repeat the Overview, make the pattern's primary practical benefit visible, and place ordinary boilerplate immediately before the library form when the comparison explains that benefit.
- R4. `Composition` remains optional for future Pattern pages, but is required for the three initial Pattern pages because each documents real interoperability.
- R5. Every present `Composition` section must contain one unordered flat list of one to three combinations and payoffs, exactly one focused code preview for the most approachable item, and a final direct link to `docs/guides/composing-patterns.md`.

**Content preservation and accuracy**

- R6. The Command pilot must retain its current teaching ladder, restore the source explanation that Command separates the operation sender from its receiver, and add only the bounded Composition preview needed by R5.
- R7. Chain of Responsibility must retain class and function construction, manual and automatic linking, continuation and result behavior, conditions, `elseChain`, asynchronous predicates, nesting, appending, Command interoperability, and all current mistakes while presenting them from simple to involved.
- R8. Invoker must retain single, mixed, and mapped construction, concurrency, ordered results, retries, timeout interaction, guards, argument forwarding, empty workloads, task/reference routing, and all current mistakes while adding a meaningful Composition section.
- R9. Library imports in examples must use package-root public names, while import-free examples may use only names introduced in the same locally understandable example; every API and behavior claim must agree with `src/index.ts` plus the nearest behavior tests.
- R10. The immutable README coverage rows must keep their stable IDs, baseline spans, evidence sets, merge relationships, and verification state while destinations follow any section moves.
- R11. A second inventory must protect meaningful facts, examples, caveats, and explanations that exist only in the current Pattern pages, including the uncommitted Command pilot.
- R12. Canonical prose must retain the current natural technical English and problem-example-result cadence without keyword stuffing, sales language, or instructions addressed to agents.

**Structural enforcement**

- R13. The validator must apply Pattern teaching checks only to canonical pages whose resolved type is `pattern` and must keep Guide and Reference validation unchanged.
- R14. The validator must enforce the machine-detectable parts of R2, R4, and R5 through H2-bounded Markdown AST sections with stable file and location diagnostics.
- R15. Approachability, pattern names, practical payoff, result clarity, prose quality, and feature ordering must remain editorial review criteria rather than keyword-based validator rules.

### Key Flows

- F1. Beginner reading path
  - **Actors:** A1
  - **Steps:** Enter at the page, run or understand the Overview preview, decide whether the pattern fits, learn the primary benefit, add core features, preview one composition, and follow the Guide only when more detail is needed.
  - **Outcome:** The reader can stop at any useful disclosure level without first reading the reference-heavy material.
  - **Covered by:** R1-R5, R12.
- F2. Documentation authoring path
  - **Actors:** A3
  - **Steps:** Read `docs/authoring.md`, inventory source guidance, reshape one Pattern page, reconcile both coverage baselines, run structural validation, and complete semantic review.
  - **Outcome:** Objective mistakes fail quickly while teaching quality remains a deliberate review task.
  - **Covered by:** R10-R15.
- F3. Composition discovery path
  - **Actors:** A1, A2
  - **Steps:** Scan one to three concrete outcomes, inspect the smallest integration example, and follow the final composing-guide link for the complete workflow.
  - **Outcome:** Composition is discoverable without duplicating its full tutorial on every Pattern page.
  - **Covered by:** R4-R5.

### Acceptance Examples

- AE1. Command composition preview
  - **Covers R5-R6, R9.**
  - **Given:** A reader understands the Command Quick start but has not opened the composition Guide.
  - **When:** They reach `Composition`.
  - **Then:** They see one to three named integrations with practical outcomes, one small guarded Command used by a Chain, and a final link to the full Guide.
- AE2. Beginner Chain progression
  - **Covers R1-R5, R7, R9.**
  - **Given:** A reader has not used Chain of Responsibility before.
  - **When:** They read from Overview through Behavior.
  - **Then:** They first see two function steps produce a result, then learn named steps and automatic linking before reaching conditions, asynchronous predicates, and advanced routing.
- AE3. Useful Invoker minimum
  - **Covers R1-R5, R8-R9.**
  - **Given:** A reader wants to run several asynchronous operations.
  - **When:** They open the Invoker page.
  - **Then:** The Overview demonstrates more than one Command running through `parallel()`, Quick start adds a concurrency cap, and later sections introduce retries, timeouts, tasks, and composition.
- AE4. Structural Overview failure
  - **Covers R2, R13-R14.**
  - **Given:** A Pattern Overview has no preview, two previews, an indented preview, or a fenced preview with 13 nonblank code lines.
  - **When:** Documentation validation runs.
  - **Then:** It emits a location-aware `pattern-overview` diagnostic and returns a failing status.
- AE5. Structural Composition failure
  - **Covers R4-R5, R13-R14.**
  - **Given:** An initial Pattern page omits Composition, or a present Composition has an ordered or invalid-size list, the wrong preview count, the wrong sequence, or no final direct composing-guide link.
  - **When:** Documentation validation runs.
  - **Then:** It emits a location-aware `pattern-composition` diagnostic and returns a failing status.
- AE6. Dual-baseline preservation
  - **Covers R6-R12.**
  - **Given:** The immutable README ledger, the current-page inventory, the rewritten Pattern pages, and the named source/test evidence.
  - **When:** A reviewer follows sources to destinations and destinations back to sources.
  - **Then:** Every stable source item is represented once at an explicit destination, every new claim has evidence, and no current correction or explanation disappears during reordering.

### Success Criteria

- A cold reader can identify the smallest successful use, fit boundary, primary benefit, core feature order, one composition path, and next document for each pattern.
- The three Pattern pages read as one documentation set while retaining the current human-authored cadence.
- Every README coverage row and current-page-only inventory item resolves to reviewed destination content.
- The validator accepts all valid Pattern fixtures and rejects every structural boundary in AE4 and AE5.
- No public API, runtime behavior, Guide, Reference, README, website, or Skill package changes are required to complete the rollout.

### Scope Boundaries

- In scope: `docs/authoring.md`, the three current Pattern pages, the documentation validator, its Jest suite and valid Pattern fixtures, and the coverage ledger.
- Out of scope: public API or runtime changes, Guide and Reference rewrites, README changes, website work, Skill generation or packaging, search metadata changes, and automated documentation-example compilation.
- Out of scope: unrelated cleanup and untracked `.DS_Store` files.

### Deferred to Follow-Up Work

- Build and evaluate the Agent Skill after the canonical pages stabilize.
- Add the canonical content source to the separate Nuxt website.
- Decide how downstream packaging rewrites or preserves relative links.
- Add automated compilation for documentation examples if manual source/test verification becomes insufficient.

### Dependencies and Assumptions

- The working tree already contains reviewed draft changes in `docs/authoring.md`, `docs/patterns/command.md`, and `docs/migration/readme-coverage.md`; implementation must build on them rather than reset them.
- The immutable README baseline remains commit `5c433dac8421718a1f3b6108652275da02418649`, blob `45f57ab27095e104281ab9e8f73ea747d06d2378`, and 905 source lines.
- `src/index.ts` remains the public export authority, and the current Chain, Command, core execution, and Invoker tests remain the behavioral evidence.
- `Composition` remains optional in the generic Pattern template, but the validator can require it for the three paths already listed in the initial canonical set.
- The repository CI uses Node 22; local Jest verification should use the supported Node 22 or Node 24 runtime rather than the known-incompatible shell Node 25 runtime.

### Sources

- `docs/authoring.md` for the active authoring and editorial contract.
- `docs/patterns/command.md`, `docs/patterns/chain-of-responsibility.md`, and `docs/patterns/invoker.md` for the current content and teaching gaps.
- `docs/migration/readme-coverage.md` and the immutable README baseline for source preservation.
- `src/index.ts`, `src/chainOfResponsibility/`, `src/command/`, `src/core/executeCommand.ts`, and `src/invoker/` for public behavior.
- `scripts/check-docs.mjs`, `scripts/check-docs.test.js`, and `scripts/fixtures/docs-check/valid/` for structural validation conventions.
- `docs/plans/2026-09-04-1117-docs-documentation-content-contract-plan.md` as completed historical context, not an artifact to modify.

---

## Planning Contract

### Implementation Summary

First protect current-page-only guidance and finish the authoring contract plus Command pilot.
Then rewrite Chain and Invoker against that reference shape while reconciling coverage destinations after each page.
Once all production pages satisfy the new rules, extend the AST validator, update its checked-in valid fixtures, and add mutation tests.
Close with a bidirectional coverage audit and a cold-context documentation review.

### Key Technical Decisions

- KTD1. **Treat the Command draft as the reference teaching sequence** (session-settled: user-approved - chosen over rewriting all pages at once: one reviewed pilot exposes placement problems before they spread). U1 completes only the missing preservation and Composition details before U2 and U3 copy its disclosure pattern. Supports R1-R8.
- KTD2. **Use two content-preservation inventories** (session-settled: user-approved - chosen over relying only on the README ledger: canonical pages now contain verified corrections and explanations that the old README never owned). Keep `RD-*` entries intact and add separate stable entries only for meaningful current-page content not already covered by an RD row. Supports R6-R12.
- KTD3. **Give each Pattern page a distinct composition preview** (session-settled: user-directed - chosen over repeating the same integration snippet: the three previews should reveal increasing composition reach). Command previews a guarded Command as a Chain step, Chain previews assembly of reusable Chain fragments, and Invoker previews parallel execution of Chain workflows exposed as Commands. Supports R4-R9.
- KTD4. **Validate section contents through root-level H2 slices in the existing Markdown AST** (session-settled: user-approved - chosen over line matching: nested headings, footnotes, and definitions must not change section boundaries or satisfy visible-content rules). Preserve the existing all-heading traversal for anchor generation. Supports R13-R15.
- KTD5. **Separate structural enforcement from editorial judgment** (session-settled: user-approved - chosen over prose heuristics: keyword checks would reward formulaic writing and still miss poor explanations). Validate counts, code form, line budget, required-page presence, list shape, element order, and resolved Guide target; review meaning, payoff, progression, and voice. Supports R2-R5, R12-R15.
- KTD6. **Keep consumer-specific behavior deferred** (session-settled: user-approved - chosen over agent frontmatter or website directives: portable Markdown already provides the shared context needed in this phase). Do not add Skill routing, Nuxt syntax, or transport rules. Supports R12.

### High-Level Technical Design

The content flow keeps one source page readable by itself while exposing progressively deeper material.

```mermaid
flowchart TB
  A[Plain definition and first success] --> B[Use and avoid boundary]
  B --> C[Primary benefit]
  C --> D[Core behavior]
  D --> E[Composition list and micro preview]
  E --> F[Advanced behavior and mistakes]
  E --> G[Complete composing guide]
```

The validator reuses the existing parsed tree but adds a Pattern-only section pass.

```mermaid
flowchart TB
  A[Parsed Markdown root] --> B[Direct root H2 boundaries]
  B --> C[Visible section node slices]
  C --> D[Overview structural checks]
  C --> E[Composition structural checks]
  D --> F[Stable diagnostics]
  E --> F
  G[Editorial and coverage review] --> H[Meaning and preservation gate]
```

### Content Placement

**Command**

- Keep the current Overview, Quick start, compact API table, Behavior ladder, Advanced merge behavior, mistakes, and qualified Related documentation.
- Restore sender/receiver decoupling in the earliest short prose location that does not burden the preview.
- Rephrase the three Composition bullets so each names the combined patterns and payoff.
- Add one guarded Command-as-Chain-step preview after the list and keep the Guide link as the final visible block.

**Chain of Responsibility**

- Use a two-function transformation in Overview so the first result demonstrates order and continuation without class setup.
- Continue in Quick start with named class steps, manual `setNext`, then array construction so automatic linking visibly removes boilerplate.
- Keep the API section to the export map and move construction or conditional explanations into Behavior.
- Order Behavior as continuation and result forwarding, supported step forms and automatic linking, live conditional routing with `elseChain`, then awaited asynchronous conditions.
- Use Composition to preview reusable Chain fragments before naming Command adaptation and Invoker execution; leave complementary conditions and deeper nesting in Advanced usage.

**Invoker**

- Use more than one small Command in Overview so `parallel()` demonstrates the reason to introduce an Invoker rather than only its constructor syntax.
- Continue in Quick start by adding the concurrency cap, then retain single and mixed Command construction without turning it into a second introduction.
- Keep public exports and limit meanings in API, but move the retry-callback tutorial to Advanced usage.
- Order Behavior as queue and concurrency, ordered default results, numeric retries, timeout interaction, then guarded execution and argument forwarding.
- Add Composition with Command and wrapped-Chain outcomes, one parallel wrapped-workflow preview, and the final Guide link.
- Convert Related documentation from an unqualified link list into short next-step prose.

### Validator Contract

- Extract section boundaries only from direct root H2 nodes; nested H2-like content does not start a section.
- Exclude footnote definitions and link definitions when deciding whether section content is visible or which visible block is final.
- Count every visible code node in Overview and Composition so indented code cannot hide an extra preview, then require the single accepted preview to be fenced and language-tagged.
- Count nonblank Overview lines from the code node value, excluding fence delimiters, and reject values above 12.
- Require Composition on the three initial Pattern paths while leaving the template optional for future Pattern pages.
- For a present Composition, require exactly one direct-root unordered flat list with one to three top-level items, exactly one visible code preview after the list, and a final visible paragraph containing an inline link that resolves to `docs/guides/composing-patterns.md` without a query or fragment.
- Use dedicated `pattern-overview` and `pattern-composition` diagnostics and retain the validator's stable diagnostic sorting and read-only behavior.

### System-Wide Impact

- **Human readers:** The entry barrier falls without removing the detailed behavior used by returning users.
- **Documentation contributors:** More objective mistakes fail locally, while the authoring contract makes the remaining editorial judgment explicit.
- **Future agent and website consumers:** Stable sections and portable links improve source usability without introducing a consumer-specific contract.
- **Runtime users:** There is no API, execution, bundle, or package-content change.

### Risks and Mitigations

- **A short example can be mechanically small but conceptually poor.** Require each preview to demonstrate why the pattern exists and include cold-context review in addition to the line cap.
- **Reordering can silently drop current-only corrections.** Create the second inventory before further page edits and audit both directions after every page.
- **Three pages can become repetitive.** Give each Composition preview a distinct role under KTD3 and keep repeated API explanation out of the preview.
- **AST traversal can count hidden content or split sections incorrectly.** Slice only on direct root H2 nodes, exclude non-visible definitions, and add nested-heading and footnote mutation tests.
- **Hardcoded initial-page requirements can accidentally become global.** Keep required Composition paths in a named allowlist and test a future Pattern page without Composition.
- **Local Jest can fail before discovery under Node 25.** Use the Node 22 CI runtime or the known-working Node 24 local runtime and treat Node 25 behavior as an environment issue.

### Sequencing and Dependencies

1. Inventory current-page-only guidance before changing more prose.
2. Finish the authoring contract and Command pilot as the reference checkpoint.
3. Rewrite Chain and reconcile its coverage destinations.
4. Rewrite Invoker and reconcile its coverage destinations.
5. Add validator rules, fixtures, and mutation coverage after all production Pattern pages satisfy the contract.
6. Perform bidirectional coverage, accuracy, cold-context, and repository-gate review.

### Sources and Research

- Chain continuation and final result behavior are owned by `src/chainOfResponsibility/ChainOfResponsibilityStep.ts` and exercised in `src/chainOfResponsibility/test/ChainOfResponsibilityStep.test.ts`.
- Ordered mixed steps, automatic linking, and nested chains are owned by `src/chainOfResponsibility/ChainOfResponsibilityFactory.ts` and exercised in `src/chainOfResponsibility/test/ChainOfResponsibility.Order.test.ts` plus `src/chainOfResponsibility/test/useChain.test.ts`.
- Command-as-step and awaited guard behavior are owned by `src/chainOfResponsibility/ChainOfResponsibilityCommandAdapter.ts`, `src/core/executeCommand.ts`, and their tests.
- Invoker construction, concurrency, and ordered results are owned by `src/invoker/Invoker.ts`, `src/invoker/Parallel.ts`, `src/invoker/test/createInvoker.test.ts`, and `src/invoker/test/Invoker.execute.test.ts`.
- Retry and timeout claims are owned by the Invoker executor files and their retry, timeout, and combined behavior tests.
- No `CONCEPTS.md` or `solutions/` corpus exists, and no external research was required because the local API, behavior tests, and documentation contract fully determine this rollout.

---

## Implementation Units

### U1. Complete the Authoring Contract and Command Pilot

- **Goal:** Establish the reviewed Pattern teaching contract and make Command its complete reference page.
- **Requirements:** R1-R6, R9-R12, R15; AE1, AE6.
- **Dependencies:** None.
- **Files:**
  - `docs/authoring.md`
  - `docs/patterns/command.md`
  - `docs/migration/readme-coverage.md`
- **Approach:**
  1. Add the current-page inventory before further prose changes, using separate stable IDs only for meaningful guidance not already owned by an `RD-*` row.
  2. Refine the authoring contract so Overview, Composition, structural validation, semantic review, and the three initial Composition requirements match R2-R5 and KTD5.
  3. Preserve the existing Command draft and restore the sender/receiver distinction required by R6.
  4. Rework only the Command Composition content into the list-preview-link sequence under KTD3.
  5. Reconcile the existing Command ledger destination changes and the new current-page inventory.
- **Patterns to follow:** Keep the current Command cadence of a short need statement, nearby code, and an observable outcome; use the package-root import and guard behavior rules in `docs/authoring.md`.
- **Test scenarios:**
  - Covers AE1. A reader reaches Composition after Behavior and can identify the Command + Chain payoff, observe one guarded adapter result, and follow the final Guide link.
  - Covers AE6. Every current Command paragraph and affected `RD-*` row has a destination or explicit merge owner after the narrow edit.
  - The Overview remains within 12 nonblank code lines and still leads into constructor properties, `useCommand`, guards, and advanced merge behavior without repetition.
- **Verification:** Command passes the existing structural validator, its examples match Command and adapter tests, and a focused editorial read finds no primary feature hidden in Advanced usage.

### U2. Rebuild Chain of Responsibility as a Feature Ladder

- **Goal:** Teach ordered continuation from a two-function success through class construction, conditional routing, composition, and advanced branches.
- **Requirements:** R1-R5, R7, R9-R12, R15; AE2, AE6.
- **Dependencies:** U1.
- **Files:**
  - `docs/patterns/chain-of-responsibility.md`
  - `docs/migration/readme-coverage.md`
- **Approach:**
  1. Replace the reference-style Overview with the compact ordered transformation defined in Content Placement.
  2. Reorder Quick start to expose the class form, manual linking, and automatic array linking as one visible benefit progression without repeating the Overview example.
  3. Reduce API to a public export map and move continuation, supported forms, and conditional shape details into the Behavior ladder.
  4. Preserve conditional `elseChain`, asynchronous conditions, outer-chain continuation, nested/complementary routes, and every current mistake at the appropriate disclosure level.
  5. Build the distinct Chain-fragment Composition preview under KTD3 and keep the composing-guide link last.
  6. Update only the ledger destinations that actually move, including the class construction and single conditional-step rows when their final sections change.
- **Patterns to follow:** Verify continuation and final result behavior against `ChainOfResponsibilityStep`; verify mixed forms, nesting, automatic linking, Command adaptation, and asynchronous guards against the named Chain tests.
- **Test scenarios:**
  - Covers AE2. Two function steps transform one value in order and expose an observable final result without class setup.
  - A reader sees manual `setNext` immediately before automatic array linking and can state which boilerplate the library removes.
  - A false live predicate selects `elseChain`, continues the outer route, and an asynchronous predicate is described as awaited.
  - The Composition preview assembles reusable Chain fragments without duplicating the guarded Command preview from U1.
  - Covers AE6. Each Chain `RD-*` row and current-page-only inventory entry resolves to the rewritten page or the existing composing Guide.
- **Verification:** The page passes current structural checks, every example uses public root exports, and section-by-section comparison preserves all current facts and corrections.

### U3. Rebuild Invoker from Parallel Success to Execution Policy

- **Goal:** Teach why multiple Commands need an Invoker before introducing limits, failure policy, tasks, mapping, and multi-pattern workflows.
- **Requirements:** R1-R5, R8-R12, R15; AE3, AE6.
- **Dependencies:** U1, U2.
- **Files:**
  - `docs/patterns/invoker.md`
  - `docs/migration/readme-coverage.md`
- **Approach:**
  1. Replace the policy catalogue in Overview with a compact multi-Command `parallel()` success and move the catalogue into later sections.
  2. Lead Quick start with the existing concurrency-cap workflow, then retain single and mixed construction as secondary creation forms.
  3. Keep the API tables compact and move the retry-callback tutorial beside the mapped-construction material in Advanced usage.
  4. Reorder Behavior around concurrency, ordered default results, numeric retries, timeout interaction, guards, and forwarded execution arguments.
  5. Add the wrapped-Chain parallel Composition preview under KTD3 and retain direct routes to task, strategy, and error references.
  6. Preserve mapping, empty-workload behavior, every existing caveat, and rewrite Related documentation as qualified next steps.
  7. Reconcile retry-callback and any other moved ledger destinations without changing source ownership fields.
- **Patterns to follow:** Verify construction against `createInvoker.test.ts`, concurrency and ordered results against `Invoker.execute.test.ts`, and retry/timeout claims against the dedicated Invoker executor tests.
- **Test scenarios:**
  - Covers AE3. More than one Command enters `parallel()` and the preview shows an ordered result without introducing limits or strategies.
  - A concurrency cap follows the unlimited preview and explains the next available slot without claiming completion order controls result order.
  - Numeric retries remain total attempts, timeout remains per attempt, and their interaction remains accurate.
  - A wrapped-Chain workload demonstrates the Invoker composition payoff without expanding into the Guide's full scenario.
  - Covers AE6. Each Invoker `RD-*` row and current-page-only inventory entry resolves to the Pattern page or its existing Reference destination.
- **Verification:** The page passes current structural checks, all limits and result claims match source tests, and a cold read distinguishes operation definition from workload policy.

### U4. Enforce the Pattern Teaching Structure

- **Goal:** Make every objective Overview and Composition invariant fail fast without encoding prose quality as syntax.
- **Requirements:** R2, R4-R5, R13-R15; AE4-AE5.
- **Dependencies:** U1, U2, U3.
- **Files:**
  - `scripts/check-docs.mjs`
  - `scripts/check-docs.test.js`
  - `scripts/fixtures/docs-check/valid/docs/patterns/command.md`
  - `scripts/fixtures/docs-check/valid/docs/patterns/chain-of-responsibility.md`
  - `scripts/fixtures/docs-check/valid/docs/patterns/invoker.md`
- **Approach:**
  1. Add root-level H2 section extraction without changing the heading set used for link anchors.
  2. Add Pattern-only Overview validation for one visible fenced preview and the 12-nonblank-line budget.
  3. Add required-initial-page and present-section Composition validation from the Validator Contract.
  4. Update all three checked-in valid Pattern fixtures instead of mutating their content during test setup.
  5. Add table-driven mutation coverage while preserving aggregate diagnostics, stable sorting, and non-mutating execution.
- **Execution note:** Add the mutation cases before finalizing each validator branch so every new rule is observed failing on an invalid fixture and passing on the checked-in valid tree.
- **Patterns to follow:** Reuse the existing mdast parser, `visit`, source positions, diagnostic helper, stable sort, temporary fixture copy, and black-box CLI test style.
- **Test scenarios:**
  - Covers AE4. Missing, duplicate, indented, and 13-line Overview previews fail; a 12-line preview containing blank lines passes.
  - Covers AE5. Missing Composition on each required initial page fails, while an additional valid future Pattern page may omit it.
  - Ordered, absent, nested-only, empty, four-item, and multiple Composition lists fail according to the flat top-level list rule.
  - Missing, duplicate, or footnote-only Composition previews fail and do not count hidden content as visible.
  - A Guide link before the preview, followed by visible content, expressed as an indirect reference, carrying a fragment/query, or resolving to another target fails.
  - H2 text inside a list, blockquote, or footnote does not split a section, and a trailing link definition does not make the final visible Guide paragraph non-final.
  - Guide and Reference fixtures remain unaffected by Pattern-only checks.
- **Verification:** The valid tree passes unchanged, every mutation emits the intended rule and location, repeated runs produce identical diagnostics, and the validator never writes to the fixture tree.

### U5. Close Accuracy, Preservation, and Reader Review

- **Goal:** Demonstrate that the stricter structure improved entry without losing content or teaching unsupported behavior.
- **Requirements:** R1-R15; AE1-AE6.
- **Dependencies:** U1, U2, U3, U4.
- **Files:**
  - `docs/migration/readme-coverage.md`
  - `docs/authoring.md`
  - `docs/patterns/command.md`
  - `docs/patterns/chain-of-responsibility.md`
  - `docs/patterns/invoker.md`
- **Approach:**
  1. Review every affected immutable `RD-*` row from source to destination, restore any missing meaning before finalization, keep verification state and merge ownership unchanged, and update only destinations required by section moves.
  2. Review every current-page inventory row in both directions so new wording has a source owner and every source item has a destination.
  3. Recheck representative examples and claims against public exports and the named behavior tests.
  4. Perform cold-context reads for Command, Chain, and Invoker using the Success Criteria.
  5. Run a structured documentation review over `docs/authoring.md` and the three Pattern pages and resolve material findings without expanding scope.
  6. Record the completed teaching-sequence checkpoint in the ledger.
- **Patterns to follow:** Use the existing ledger's stable-ID, evidence-key, merge-target, and verification conventions; preserve the current final migration review rather than replacing it.
- **Test scenarios:**
  - Covers AE6. Sampling each moved row in both directions reveals no orphaned source fact, unexplained destination claim, or stale anchor.
  - A first-time reader can stop after Overview and decision sections with a useful result, while an experienced reader can still locate every detailed behavior and mistake.
  - A coding agent given one Pattern page does not invent a deep import, unsupported method, or automatic direct-Command guard behavior.
  - Structured review reports no unresolved high-severity content-preservation, accuracy, or beginner-progression finding.
- **Verification:** The ledger records both baselines as complete, automated gates pass under a supported Node runtime, the final diff contains only in-scope files, and unrelated `.DS_Store` files remain untouched.

---

## Verification Contract

### Automated Gates

| Gate | Scope | Expected result |
|---|---|---|
| `npm run test:docs` | Validator unit and mutation coverage | All valid and invalid fixture scenarios pass. |
| `npm run docs:check` | Entire canonical documentation graph | No structural, portability, link, export, Overview, or Composition diagnostic. |
| `npm run lint` | Changed validator and repository source lint | No lint error. |
| `npm run test` | Existing Chain, Command, core execution, and Invoker behavior | No regression in the evidence used by documentation claims. |
| `npm run build` | TypeScript public package build | Public exports used by examples remain valid. |
| `git diff --check` | Final patch | No whitespace error. |

Run Node-based Jest gates with the CI Node 22 runtime or the known-working Node 24 runtime.
Do not diagnose the known shell Node 25 pre-discovery `localStorage` failure as a documentation regression.

### Coverage and Accuracy Gates

- Keep all `RD-*` source identity fields, merge ownership, and verification state stable; update only destinations justified by actual content moves.
- Complete both source-to-destination and destination-to-source review for the immutable README and current-page inventories.
- Verify Chain continuation, Command guards, Invoker concurrency, retries, timeouts, and result claims against the source and tests listed in the Planning Contract.
- Confirm every fenced example uses a package-root public import or relies only on names introduced in the same locally understandable preview.

### Editorial Gates

- Read each Pattern page without the other pages and apply the Success Criteria from the perspective of a first-time user.
- Confirm Overview and Composition examples are conceptually minimal, not merely short enough to pass validation.
- Confirm each Composition list item names the combined patterns and a practical outcome.
- Confirm the three composition previews reveal different steps of the wider composition story and all end at the same Guide.
- Complete a structured documentation review of the authoring contract and all three Pattern pages after automated checks pass.

---

## Definition of Done

- The authoring contract states the complete beginner-first Pattern sequence and separates validator rules from editorial rules.
- Command remains the reviewed pilot, explicitly preserves sender/receiver separation, and contains the agreed Composition micro preview.
- Chain and Invoker follow the same disclosure model without losing any immutable-README or current-page guidance.
- All three current Pattern pages include one structurally valid and semantically useful Composition section.
- The documentation validator enforces every objective Overview and Composition rule with location-aware diagnostics.
- The checked-in valid fixtures truthfully model the contract, and mutation tests cover visible-content and section-boundary edge cases.
- The coverage ledger records both source baselines, current destinations, evidence, and final review state.
- Automated, accuracy, cold-context, and structured review gates pass under a supported Node runtime.
- The final diff contains no public API, runtime, README, Guide, Reference, website, Skill packaging, unrelated cleanup, or abandoned experimental change.
