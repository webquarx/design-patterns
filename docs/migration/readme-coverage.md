# README Migration Coverage Ledger

This ledger controls the migration of the original README into the canonical documentation set. Source inventory was completed before any destination or disposition was assigned.

## Immutable baseline

- Commit: `5c433dac8421718a1f3b6108652275da02418649`
- `README.md` blob: `45f57ab27095e104281ab9e8f73ea747d06d2378`
- Line count: 905

Line spans below refer only to that immutable baseline. Stable IDs do not change if wording or destinations change later.

## Source inventory

| ID | Baseline heading | Baseline lines | Kind | Concise source meaning | Disposition | Destination | Merge target | Code/test evidence | Initial verification |
|---|---|---:|---|---|---|---|---|---|---|
| RD-001 | `Design Patterns` | 1-10 | fact | Package name plus npm, CI, coverage, style, bundle-size, dependency-count, and tree-shaking badges. | `rewrite` | `README.md#design-patterns` | Not applicable | `E-PACKAGE` | `V1` |
| RD-002 | `Description` | 12-14 | fact | The package is a lightweight design-pattern library for JavaScript and TypeScript projects. | `rewrite` | `README.md#description` | Not applicable | `E-PACKAGE` | `V1` |
| RD-003 | `Chain Of Responsibility` | 15-24 | example | A class extends `ChainOfResponsibilityStep`; its `execute` method is asynchronous and delegates with `super.execute`. | `move` | `docs/patterns/chain-of-responsibility.md#quick-start` | Not applicable | `E-CHAIN-CORE` | `V1` |
| RD-004 | `Constructing a Chain` | 26-40 | example | Classic construction links individual step instances in order with repeated `setNext` calls, then executes the first step. | `move` | `docs/patterns/chain-of-responsibility.md#quick-start` | Not applicable | `E-CHAIN-CORE` | `V1` |
| RD-005 | `Constructing a Chain` | 42-55 | behavior | `ChainOfResponsibility` accepts an ordered step array, calls `setNext` automatically, and itself behaves as a normal chain step. | `move` | `docs/patterns/chain-of-responsibility.md#behavior` | Not applicable | `E-CHAIN-CORE` | `V1` |
| RD-006 | `Constructing a Chain` | 43-53 | example | Array-based construction creates and executes a three-step chain without naming or linking each next step. | `merge` | `docs/patterns/chain-of-responsibility.md#quick-start` | `RD-004` | `E-CHAIN-CORE` | `V1` |
| RD-007 | `Using a Function instead of a Step` | 57-69 | example | A function can stand in for a step in a mixed function/class chain and call the supplied continuation. | `move` | `docs/patterns/chain-of-responsibility.md#quick-start` | Not applicable | `E-CHAIN-CORE` | `V1` |
| RD-008 | `Using a Function instead of a Step` | 70-71 | behavior | A function step's `execute` argument invokes the next step, analogous to `super.execute` in a class step. | `move` | `docs/patterns/chain-of-responsibility.md#behavior` | Not applicable | `E-CHAIN-CORE` | `V1` |
| RD-009 | `Constructing with useChain Function` | 73-93 | example | `useChain` can create one function step or a whole chain containing reused steps, functions, and class instances. | `move` | `docs/patterns/chain-of-responsibility.md#quick-start` | Not applicable | `E-CHAIN-CORE` | `V1` |
| RD-010 | `Merging Chains` | 95-110 | caveat | Linking another chain with ordinary next-step access can lose the first chain's remaining steps; `setLast` appends at the final step. | `rewrite` | `docs/guides/composing-patterns.md#workflow` | Not applicable | `E-CHAIN-COMPOSE` | `V1` |
| RD-011 | `Merging Chains` | 98-110 | example | Two class-based chains are joined with `setLast`, making the former last step point to the second chain. | `merge` | `docs/guides/composing-patterns.md#workflow` | `RD-010` | `E-CHAIN-COMPOSE` | `V1` |
| RD-012 | `Merging With Nesting` | 112-114 | behavior | Nested chains flatten into one execution sequence, allowing separately built chain fragments to be combined later. | `move` | `docs/guides/composing-patterns.md#goal` | Not applicable | `E-CHAIN-COMPOSE` | `V1` |
| RD-013 | `Merging With Nesting` | 116-133 | example | Two `ChainOfResponsibility` instances are nested in a parent chain whose execution visits all four steps. | `move` | `docs/guides/composing-patterns.md#examples` | Not applicable | `E-CHAIN-COMPOSE` | `V1` |
| RD-014 | `Merging With Nesting` | 135-148 | example | `useChain` also nests separately created subchains containing class and function steps. | `move` | `docs/guides/composing-patterns.md#examples` | Not applicable | `E-CHAIN-COMPOSE` | `V1` |
| RD-015 | `Chain with a Condition` | 150-165 | example | A false conditional subchain skips its steps without interrupting the containing chain, so the following step still runs. | `move` | `docs/patterns/chain-of-responsibility.md#behavior` | Not applicable | `E-CHAIN-COND` | `V1` |
| RD-016 | `Chain with a Condition` | 166-168 | fact | A conditional `chain` may be a step, chain, step function, or array; `canExecute` may be a boolean or a synchronous or asynchronous predicate. | `move` | `docs/patterns/chain-of-responsibility.md#behavior` | Not applicable | `E-CHAIN-COND` | `V1` |
| RD-017 | `Chain with a Condition` | 169-177 | example | `useChain` creates a single conditional step whose predicate reads execution parameters. | `move` | `docs/patterns/chain-of-responsibility.md#behavior` | Not applicable | `E-CHAIN-COND` | `V1` |
| RD-018 | `Chain with a Condition` | 178-191 | example | Multiple conditional subchains can select complementary paths from the same execution context. | `move` | `docs/patterns/chain-of-responsibility.md#advanced-usage` | Not applicable | `E-CHAIN-COND` | `V1` |
| RD-019 | `Chain with a Condition` | 193-201 | behavior | Optional `elseChain` runs when `canExecute` is false. | `move` | `docs/patterns/chain-of-responsibility.md#behavior` | Not applicable | `E-CHAIN-COND` | `V1` |
| RD-020 | `Chain with a Condition` | 194-201 | example | A `useChain` object selects between `chain` and `elseChain` from a parameter-based predicate. | `merge` | `docs/patterns/chain-of-responsibility.md#behavior` | `RD-019` | `E-CHAIN-COND` | `V1` |
| RD-021 | `Chain with a Condition` | 203-225 | caveat | Precomputing a boolean condition before execution observes stale context when an earlier step mutates it; a function-valued condition reads the current value. | `rewrite` | `docs/patterns/chain-of-responsibility.md#common-mistakes` | Not applicable | `E-CHAIN-COND` | `V1` |
| RD-022 | `Chain with a Condition` | 207-225 | example | The invalid conditional-chain example captures `context.canExecute` too early and contrasts it with a predicate function. | `merge` | `docs/patterns/chain-of-responsibility.md#common-mistakes` | `RD-021` | `E-CHAIN-COND` | `V1` |
| RD-023 | `Chain with a Condition` | 226-238 | behavior | Chain execution waits for an asynchronous `canExecute` predicate before deciding whether to run the step. | `move` | `docs/patterns/chain-of-responsibility.md#behavior` | Not applicable | `E-CHAIN-COND` | `V1` |
| RD-024 | `Chain with a Condition` | 228-238 | example | A conditional step resolves its predicate after a timeout and is awaited through `chain.execute`. | `merge` | `docs/patterns/chain-of-responsibility.md#behavior` | `RD-023` | `E-CHAIN-COND` | `V1` |
| RD-025 | `Using the Command as a Chain Of Responsibility Step` | 240-245 | behavior | `useChain` adapts a Command as a chain step, forwarding execution arguments to the command guard and body and awaiting asynchronous guards. | `move` | `docs/guides/composing-patterns.md#workflow` | Not applicable | `E-COMPOSE` | `V1` |
| RD-026 | `Using the Command as a Chain Of Responsibility Step` | 246-265 | example | A guarded decrement command and a property-backed increment command run as chain steps and produce a final sum of two. | `move` | `docs/guides/composing-patterns.md#examples` | Not applicable | `E-COMPOSE` | `V1` |
| RD-027 | `Command` | 267-276 | example | A Command subclass defines the base class's asynchronous abstract `execute` method. | `move` | `docs/patterns/command.md#overview` | Not applicable | `E-COMMAND` | `V1` |
| RD-028 | `Command` | 278-289 | behavior | Commands commonly receive operation state through their constructor so `execute` can remain independent of caller context, though execute arguments remain supported. | `rewrite` | `docs/patterns/command.md#behavior` | Not applicable | `E-COMMAND` | `V1` |
| RD-029 | `Command` | 279-289 | example | A Command stores a constructor parameter and returns it from a parameterless `execute`. | `merge` | `docs/patterns/command.md#quick-start` | `RD-031` | `E-COMMAND` | `V1` |
| RD-030 | `Constructing a Command` | 291-293 | fact | The Command pattern encapsulates requests as objects, separates sender from receiver, and usually supplies operation parameters at construction. | `rewrite` | `docs/patterns/command.md#overview` | Not applicable | `E-COMMAND` | `V1` |
| RD-031 | `Constructing a Command` | 294-319 | example | Classic construction declares and initializes each command property explicitly before executing the instance. | `move` | `docs/patterns/command.md#quick-start` | Not applicable | `E-COMMAND` | `V1` |
| RD-032 | `Constructing a Command` | 321-338 | example | Generic Command properties allow object-based construction without a handwritten constructor. | `move` | `docs/patterns/command.md#quick-start` | Not applicable | `E-COMMAND` | `V1` |
| RD-033 | `Constructing a Command` | 339-339 | behavior | The base Command class creates, types, and assigns constructor properties. | `move` | `docs/patterns/command.md#behavior` | Not applicable | `E-COMMAND` | `V1` |
| RD-034 | `Constructing a Command` | 340-340 | caveat | Constructor properties named `execute` or `canExecute` can overwrite the instance methods at runtime; the source calls this prohibited, but the implementation does not reject it. | `rewrite` | `docs/patterns/command.md#common-mistakes` | Not applicable | `E-COMMAND` | `V1` |
| RD-035 | `Command with a Condition` | 342-354 | behavior | A subclass may override `canExecute`; the default is true, it receives the same parameters as `execute`, and it may be asynchronous. | `rewrite` | `docs/patterns/command.md#behavior` | Not applicable | `E-COMMAND` | `V1` |
| RD-036 | `Command with a Condition` | 346-352 | example | A Command subclass defines a parameter-based `canExecute` method. | `merge` | `docs/patterns/command.md#behavior` | `RD-035` | `E-COMMAND` | `V1` |
| RD-037 | `Constructing with useCommand Function` | 355-364 | example | `useCommand` accepts an execute function and returns a command whose `execute` receives caller arguments. | `move` | `docs/patterns/command.md#quick-start` | Not applicable | `E-COMMAND` | `V1` |
| RD-038 | `Constructing with useCommand Function` | 366-379 | example | A second `useCommand` argument supplies properties through `this` to a normal function body. | `move` | `docs/patterns/command.md#behavior` | Not applicable | `E-COMMAND` | `V1` |
| RD-039 | `Constructing with useCommand Function` | 369-369 | caveat | An arrow execute function cannot receive property-backed `this`. | `move` | `docs/patterns/command.md#common-mistakes` | Not applicable | `E-COMMAND` | `V1` |
| RD-040 | `Constructing with useCommand Function` | 381-390 | example | The object form of `useCommand` supplies both `execute` and `canExecute`; the source comment contradicts its false guard and needs correction. | `rewrite` | `docs/patterns/command.md#common-mistakes` | Not applicable | `E-COMMAND` | `V1` |
| RD-041 | `Merging object properties with useCommand` | 392-405 | caveat | Assigning the object-form command definition to a variable first avoids a TypeScript casting problem described for an inline object. | `rewrite` | `docs/patterns/command.md#common-mistakes` | Not applicable | `E-COMMAND` | `V1` |
| RD-042 | `Merging object properties with useCommand` | 396-405 | example | `useCommand` consumes a variable whose method reads another object property through `this`. | `move` | `docs/patterns/command.md#advanced-usage` | Not applicable | `E-COMMAND` | `V1` |
| RD-043 | `Merging object properties with useCommand` | 407-420 | behavior | Object properties and explicit `useCommand` properties merge into the execute function's `this` type and value. | `move` | `docs/patterns/command.md#advanced-usage` | Not applicable | `E-COMMAND` | `V1` |
| RD-044 | `Merging object properties with useCommand` | 408-420 | example | An object carrying `foo` merges with supplied `bar`, and `execute` reads both. | `merge` | `docs/patterns/command.md#advanced-usage` | `RD-043` | `E-COMMAND` | `V1` |
| RD-045 | `Merging object properties with useCommand` | 422-426 | behavior | Explicit `useCommand` properties can override default properties from the object definition. | `move` | `docs/patterns/command.md#advanced-usage` | Not applicable | `E-COMMAND` | `V1` |
| RD-046 | `Using the Chain Of Responsibility as a Command` | 428-438 | behavior | `useCommand` adapts a chain's first step as a Command and forwards command execution arguments to the chain. | `move` | `docs/guides/composing-patterns.md#workflow` | Not applicable | `E-COMPOSE` | `V1` |
| RD-047 | `Using the Chain Of Responsibility as a Command` | 432-438 | example | A function chain is wrapped as a command and executed with an object context. | `merge` | `docs/guides/composing-patterns.md#workflow` | `RD-046` | `E-COMPOSE` | `V1` |
| RD-048 | `Using the Chain Of Responsibility as a Command` | 439-443 | fact | Chain-as-command supports request/post-processing pipelines and lets an Invoker run several such pipelines while hiding retrieval and response adaptation from callers. | `rewrite` | `docs/guides/composing-patterns.md#workflow` | Not applicable | `E-COMPOSE` | `V1` |
| RD-049 | `Using the Chain Of Responsibility as a Command` | 445-460 | behavior | A plain chain has no command guard, but a conditional chain can be wrapped as a command to combine chain-level and command-adapter conditional behavior. | `rewrite` | `docs/guides/composing-patterns.md#workflow` | Not applicable | `E-COMPOSE` | `V1` |
| RD-050 | `Using the Chain Of Responsibility as a Command` | 447-460 | example | A predeclared chain is nested in a true conditional chain and wrapped with `useCommand`. | `merge` | `docs/guides/composing-patterns.md#workflow` | `RD-049` | `E-COMPOSE` | `V1` |
| RD-051 | `Invoker` | 462-464 | fact | Invoker creates a queue of commands for sequential or parallel execution. | `move` | `docs/patterns/invoker.md#overview` | Not applicable | `E-INVOKER` | `V1` |
| RD-052 | `Constructing an Invoker` | 465-470 | example | An Invoker can be constructed from one Command. | `move` | `docs/patterns/invoker.md#quick-start` | Not applicable | `E-INVOKER` | `V1` |
| RD-053 | `Constructing an Invoker` | 472-478 | example | An Invoker can be constructed from an array mixing Command subclasses and `useCommand` results. | `move` | `docs/patterns/invoker.md#quick-start` | Not applicable | `E-INVOKER` | `V1` |
| RD-054 | `Constructing an Invoker` | 480-486 | example | An Invoker can map an arbitrary data array to commands with a `createCommand` function. | `move` | `docs/patterns/invoker.md#advanced-usage` | Not applicable | `E-INVOKER` | `V1` |
| RD-055 | `Setting Execution Limits` | 488-490 | fact | Invoker-wide command execution limits apply to the complete execution process. | `move` | `docs/patterns/invoker.md#api` | Not applicable | `E-LIMITS` | `V1` |
| RD-056 | `Concurrent` | 491-496 | behavior | `concurrent` limits how many commands run at once; omitting it allows all commands to run concurrently. | `rewrite` | `docs/patterns/invoker.md#behavior` | Not applicable | `E-LIMITS` | `V1` |
| RD-057 | `Concurrent` | 493-496 | example | `limit({ concurrent: 2 })` sets an Invoker-wide concurrency cap of two. | `merge` | `docs/patterns/invoker.md#quick-start` | `RD-056` | `E-LIMITS` | `V1` |
| RD-058 | `Retries` | 498-509 | behavior | Numeric `retries` controls total command attempts after errors; the source describes a default of one and three configured attempts. | `rewrite` | `docs/patterns/invoker.md#behavior` | Not applicable | `E-LIMITS` | `V1` |
| RD-059 | `Retries` | 503-509 | example | `limit({ retries: 3 })` allows each failing command to execute up to three times before rejection. | `merge` | `docs/patterns/invoker.md#behavior` | `RD-058` | `E-LIMITS` | `V1` |
| RD-060 | `Retries` | 511-523 | behavior | A retries callback may be asynchronous, receives command, attempt, error, and execution arguments, and returns whether execution should continue. | `move` | `docs/patterns/invoker.md#advanced-usage` | Not applicable | `E-LIMITS` | `V1` |
| RD-061 | `Retries` | 525-533 | example | A retries callback continues while the current attempt is less than three. | `merge` | `docs/patterns/invoker.md#advanced-usage` | `RD-060` | `E-LIMITS` | `V1` |
| RD-062 | `Timeout` | 535-542 | behavior | `timeout` is a per-command millisecond limit; reaching it fails the task with an operation-timeout error. | `rewrite` | `docs/patterns/invoker.md#behavior` | Not applicable | `E-LIMITS` | `V1` |
| RD-063 | `Timeout` | 539-542 | example | `limit({ timeout: 100 })` sets a 100 ms per-command timeout. | `merge` | `docs/patterns/invoker.md#behavior` | `RD-062` | `E-LIMITS` | `V1` |
| RD-064 | `Timeout` | 544-546 | behavior | Timeout and retries compose: a timed-out attempt may be retried until the retry limit or eventual success. | `rewrite` | `docs/patterns/invoker.md#behavior` | Not applicable | `E-LIMITS` | `V1` |
| RD-065 | `Invoker Tasks` | 548-558 | fact | A command may be represented as a task for status monitoring or custom limits; `command` is required and other task fields are optional. | `move` | `docs/reference/invoker-tasks.md#overview` | Not applicable | `E-TASKS` | `V1` |
| RD-066 | `Invoker Tasks` | 553-558 | example | An Invoker accepts a task object containing a `useCommand` result. | `merge` | `docs/reference/invoker-tasks.md#overview` | `RD-065` | `E-TASKS` | `V1` |
| RD-067 | `Task Statuses` | 560-569 | behavior | The task `status` progresses among `idle`, `pending`, `fulfilled`, and `rejected`, with each state tied to queue, running, success, or error. | `move` | `docs/reference/invoker-tasks.md#definitions` | Not applicable | `E-TASKS` | `V1` |
| RD-068 | `Task Limits` | 571-577 | behavior | Per-task limits override the corresponding Invoker-wide limits. | `move` | `docs/reference/invoker-tasks.md#behavior` | Not applicable | `E-TASKS` | `V1` |
| RD-069 | `Task Limits` | 574-594 | example | Per-task numeric or callback retries override Invoker retries while bare commands inherit the common value. | `move` | `docs/reference/invoker-tasks.md#examples` | Not applicable | `E-TASKS` | `V1` |
| RD-070 | `Task Limits` | 596-608 | example | Per-task timeout overrides Invoker timeout while bare commands inherit the common value. | `move` | `docs/reference/invoker-tasks.md#examples` | Not applicable | `E-TASKS` | `V1` |
| RD-071 | `Task Result` | 610-616 | behavior | A task's `result` exposes the returned `value` or caught `error`; both are undefined before completion. | `move` | `docs/reference/invoker-tasks.md#definitions` | Not applicable | `E-TASKS` | `V1` |
| RD-072 | `Task Key` | 618-626 | behavior | Each task receives a UUID-shaped key automatically when one is not provided. | `move` | `docs/reference/invoker-tasks.md#definitions` | Not applicable | `E-TASKS` | `V1` |
| RD-073 | `Task Key` | 620-626 | example | Constructing an Invoker from a keyless task demonstrates the generated key. | `merge` | `docs/reference/invoker-tasks.md#definitions` | `RD-072` | `E-TASKS` | `V1` |
| RD-074 | `Task Key` | 628-629 | fact | The built-in key generator uses `Math.random` and no crypto dependency because task keys do not require strong randomness. | `move` | `docs/reference/invoker-tasks.md#edge-cases` | Not applicable | `E-TASKS` | `V1` |
| RD-075 | `Task Key` | 631-641 | example | Callers may provide their own key while mapping arbitrary data to tasks; the implementation replaces a falsy key rather than only an absent key. | `rewrite` | `docs/reference/invoker-tasks.md#examples` | Correct the source wording to match `InvokerCommandTaskFactory`. | `E-TASKS` | `V1` |
| RD-076 | `Task Key` | 642-647 | example | A task key can provide a stable UI-framework list key, illustrated with a Vue template. | `move` | `docs/reference/invoker-tasks.md#examples` | Not applicable | `E-TASKS` | `V1` |
| RD-077 | `useTask Function` | 649-664 | behavior | `useTask` fills required task fields and source-stated defaults for status, retries, result, and generated key; the retries claim requires correction against implementation. | `rewrite` | `docs/reference/invoker-tasks.md#definitions` | Not applicable | `E-TASKS` | `V1` |
| RD-078 | `useTask Function` | 652-664 | example | Logging a `useTask` result illustrates the source-stated default task shape. | `merge` | `docs/reference/invoker-tasks.md#definitions` | `RD-077` | `E-TASKS` | `V1` |
| RD-079 | `useTask Function` | 665-666 | behavior | Invoker mutates task status and result, allowing observers such as Vue or MobX to track execution. | `move` | `docs/reference/invoker-tasks.md#behavior` | Not applicable | `E-TASKS` | `V1` |
| RD-080 | `useTask Function` | 668-687 | example | A Vue reactive task observes the `idle`, `pending`, and `fulfilled` transitions during parallel execution. | `move` | `docs/reference/invoker-tasks.md#examples` | Not applicable | `E-TASKS` | `V1` |
| RD-081 | `Retrieving all tasks` | 689-701 | behavior | The read-only `tasks` property is available during execution and returns the live backing array rather than a copy. | `rewrite` | `docs/reference/invoker-tasks.md#behavior` | Not applicable | `E-TASKS` | `V1` |
| RD-082 | `Retrieving all tasks` | 693-699 | example | A caller iterates every task and reads its status from `invoker.tasks`. | `merge` | `docs/reference/invoker-tasks.md#behavior` | `RD-081` | `E-TASKS` | `V1` |
| RD-083 | `Execution Strategies` | 702-709 | behavior | A strategy controls continuation and result settlement; `.strategy(...)` returns the same Invoker for chaining. | `move` | `docs/reference/execution-strategies.md#overview` | Not applicable | `E-STRATEGY` | `V1` |
| RD-084 | `Execution Strategies` | 705-709 | example | An Invoker selects the all strategy before parallel execution, using a source API spelling that requires correction. | `rewrite` | `docs/reference/execution-strategies.md#examples` | Not applicable | `E-STRATEGY` | `V1` |
| RD-085 | `all Strategy` | 711-718 | behavior | The default all strategy mirrors `Promise.all`: it resolves ordered values after all tasks or rejects on the first failure and cancels remaining task records. | `rewrite` | `docs/reference/execution-strategies.md#behavior` | Not applicable | `E-ALL` | `V1` |
| RD-086 | `all Strategy` | 721-738 | example | Two timed commands run with all and yield `[10, 20]`, using a source API spelling that requires correction. | `rewrite` | `docs/reference/execution-strategies.md#examples` | Not applicable | `E-ALL` | `V1` |
| RD-087 | `allSettled Strategy` | 740-747 | behavior | All-settled waits for every task, never rejects for a task failure, and does not cancel task records. | `move` | `docs/reference/execution-strategies.md#behavior` | Not applicable | `E-ALLSETTLED` | `V1` |
| RD-088 | `allSettled Strategy` | 744-745 | behavior | All-settled returns objects containing either `value` or `error`, including timeout errors. | `move` | `docs/reference/execution-strategies.md#definitions` | Not applicable | `E-ALLSETTLED` | `V1` |
| RD-089 | `allSettled Strategy` | 749-766 | example | One rejecting and one resolving command produce an error/value result array, using a source API spelling that requires correction. | `rewrite` | `docs/reference/execution-strategies.md#examples` | Not applicable | `E-ALLSETTLED` | `V1` |
| RD-090 | `any Strategy` | 768-774 | behavior | Any resolves the first successful task's scalar result and cancels remaining task records. | `rewrite` | `docs/reference/execution-strategies.md#behavior` | Not applicable | `E-ANY` | `V1` |
| RD-091 | `any Strategy` | 772-772 | behavior | Any rejects with an `AggregateError` containing every task error when all tasks fail. | `move` | `docs/reference/execution-strategies.md#edge-cases` | Not applicable | `E-ANY` | `V1` |
| RD-092 | `any Strategy` | 776-789 | example | Mixed resolving and rejecting commands return the first success, `20`, while later task records are canceled; the strategy spelling requires correction. | `rewrite` | `docs/reference/execution-strategies.md#examples` | Not applicable | `E-ANY` | `V1` |
| RD-093 | `race Strategy` | 791-798 | behavior | Race settles from the first completed task, resolving its value or rejecting with its error, and cancels remaining task records. | `rewrite` | `docs/reference/execution-strategies.md#behavior` | Not applicable | `E-RACE` | `V1` |
| RD-094 | `race Strategy` | 800-812 | example | A first rejection makes race fail and the other task record is canceled; the source describes the error as a returned value and needs correction. | `rewrite` | `docs/reference/execution-strategies.md#examples` | Not applicable | `E-RACE` | `V1` |
| RD-095 | `race Strategy` | 814-828 | example | A first success makes race resolve the scalar value `10` and cancels later task records. | `rewrite` | `docs/reference/execution-strategies.md#examples` | Not applicable | `E-RACE` | `V1` |
| RD-096 | `Custom Strategy` | 830-834 | fact | Custom strategies support result-dependent continuation and settlement beyond the built-in strategies. | `move` | `docs/reference/execution-strategies.md#overview` | Not applicable | `E-STRATEGY` | `V1` |
| RD-097 | `Custom Strategy` | 834-851 | behavior | A custom strategy receives each settled task and returns `runNext` plus a `settle` mode: `all`, `error`, `aggregateError`, `successful`, or `aggregateSuccessful`. | `rewrite` | `docs/reference/execution-strategies.md#definitions` | Not applicable | `E-STRATEGY` | `V1` |
| RD-098 | `Custom Strategy` | 853-863 | example | A custom function recreates all-settled behavior with `runNext: true` and `settle: 'all'`. | `move` | `docs/reference/execution-strategies.md#examples` | Not applicable | `E-STRATEGY` | `V1` |
| RD-099 | `Parallel` | 865-866 | behavior | `.parallel()` starts multiple commands without waiting for each previous command to finish. | `move` | `docs/patterns/invoker.md#behavior` | Not applicable | `E-PARALLEL` | `V1` |
| RD-100 | `Parallel` | 868-870 | behavior | An optional concurrency limit controls simultaneous starts; without it, all commands start concurrently. | `move` | `docs/patterns/invoker.md#behavior` | Not applicable | `E-PARALLEL` | `V1` |
| RD-101 | `Parallel` | 871-872 | behavior | The selected strategy controls whether execution continues and whether results settle as fulfilled values or aggregate errors. | `move` | `docs/patterns/invoker.md#behavior` | Not applicable | `E-PARALLEL` | `V1` |
| RD-102 | `Parallel` | 874-874 | behavior | Unlimited parallel execution with the default all strategy is equivalent to `Promise.all`. | `move` | `docs/patterns/invoker.md#behavior` | Not applicable | `E-PARALLEL` | `V1` |
| RD-103 | `Parallel` | 876-876 | behavior | Parallel execution forwards every caller argument to each command's `canExecute` and `execute`. | `move` | `docs/patterns/invoker.md#behavior` | Not applicable | `E-PARALLEL` | `V1` |
| RD-104 | `Parallel` | 878-880 | example | A one-line Invoker call runs commands in parallel with at most two active at once. | `move` | `docs/patterns/invoker.md#quick-start` | Not applicable | `E-PARALLEL` | `V1` |
| RD-105 | `Operation Timeout` | 884-893 | behavior | A task that reaches its timeout records an operation-timeout failure with message `Operation Timeout`, code `ETIME`, a key-specific description, and the task in details. | `rewrite` | `docs/reference/operation-errors.md#definitions` | Not applicable | `E-ERRORS` | `V1` |
| RD-106 | `Operation Canceled` | 895-905 | behavior | Canceling a task record, including after an earlier parallel failure, records message `Operation Canceled`, code `ECANCEL`, a key-specific description, and the task in details. | `rewrite` | `docs/reference/operation-errors.md#definitions` | Not applicable | `E-ERRORS` | `V1` |

## Current Pattern page inventory

This second inventory protects guidance that was added to the canonical Pattern pages after the immutable README was written. It does not duplicate meanings already owned by an `RD-*` row. These Git blob IDs identify the source snapshots captured from the working tree before the beginner-first rewrites continued on 2026-09-05:

- `docs/patterns/chain-of-responsibility.md`: `0275f5534b833563b033345307869328f53b31f8`
- `docs/patterns/command.md`: durable snapshot `docs/migration/snapshots/command-pilot.md` at blob `e99e31cae5e2dc4f819faf6e3b84f4c5b6031e6b` (the accepted, uncommitted Command pilot)
- `docs/patterns/invoker.md`: `7354544438c82fc0e9f96a53b9339c8cf1be0668`

Current-page IDs remain stable as prose moves. Source anchors identify where the protected meaning appeared in the captured page; destinations identify where it lives after editing. `P1` means the current-page meaning has an explicit destination and its factual claims were checked against the named evidence set.

| ID | Captured page | Source anchor | Kind | Protected current-page meaning | Destination | Code/test evidence | Preservation state |
|---|---|---|---|---|---|---|---|
| CP-001 | Chain of Responsibility | `#when-to-use`, `#when-not-to-use` | explanation | Choose a Chain when ordered steps need continuation control, reuse, conditional routing, or later composition; prefer ordinary function composition for a fixed local sequence and Invoker for unrelated concurrent work. | `docs/patterns/chain-of-responsibility.md#when-to-use`, `docs/patterns/chain-of-responsibility.md#when-not-to-use` | `E-CHAIN-CORE`, `E-INVOKER` | `P1` |
| CP-002 | Chain of Responsibility | `#quick-start` | fact | `setNext` returns the step that was just attached, so consecutive calls advance the link point through the chain. | `docs/patterns/chain-of-responsibility.md#quick-start` | `E-CHAIN-CORE` | `P1` |
| CP-003 | Chain of Responsibility | `#behavior` | behavior | When the final step delegates, the default result is `undefined` for no arguments, the argument itself for one argument, and an array for multiple arguments. | `docs/patterns/chain-of-responsibility.md#behavior` | `E-CHAIN-CORE` | `P1` |
| CP-004 | Chain of Responsibility | `#advanced-usage` | caveat | Extract a named subchain when nested conditional definitions make execution order hard to see. | `docs/patterns/chain-of-responsibility.md#advanced-usage` | `E-CHAIN-COND` | `P1` |
| CP-005 | Chain of Responsibility | `#common-mistakes` | caveat | Omitting `next` or `super.execute` intentionally stops a route, but it is an error when later steps are expected to run. | `docs/patterns/chain-of-responsibility.md#common-mistakes` | `E-CHAIN-CORE` | `P1` |
| CP-006 | Command | `#when-to-use`, `#when-not-to-use` | explanation | Choose a Command when an operation must travel with data, be delayed, guarded, or passed to another pattern; prefer a plain function without those needs and Invoker when the real problem is workload policy. | `docs/patterns/command.md#when-to-use`, `docs/patterns/command.md#when-not-to-use` | `E-COMMAND`, `E-INVOKER` | `P1` |
| CP-007 | Command | `#api` | fact | `Command`, `useCommand`, and `ICommand` are the public creation and shared-shape entry points; `ICommand` allows an optional `canExecute` guard. | `docs/patterns/command.md#api` | `E-COMMAND` | `P1` |
| CP-008 | Command | `#behavior` | caveat | Constructor property assignment is shallow and does not clone nested objects or arrays. | `docs/patterns/command.md#behavior` | `E-COMMAND` | `P1` |
| CP-009 | Command | `#behavior`, `#common-mistakes` | behavior | Calling `execute` directly bypasses `canExecute`; application code must check and await the guard, while Chain and Invoker adapters do that before execution. | `docs/patterns/command.md#behavior`, `docs/patterns/command.md#common-mistakes` | `E-COMMAND`, `E-COMPOSE`, `E-INVOKER` | `P1` |
| CP-010 | Command | `#advanced-usage` | behavior | The object form of `useCommand` ignores `execute` and `canExecute` keys in its second property argument, so those values cannot replace the definition object's methods. | `docs/patterns/command.md#advanced-usage` | `E-COMMAND` | `P1` |
| CP-011 | Command | `#common-mistakes` | caveat | An inline object definition is valid when TypeScript can infer its properties; a named definition and explicit combined `this` type are needed only when second-argument properties make inference awkward. | `docs/patterns/command.md#common-mistakes` | `E-COMMAND` | `P1` |
| CP-012 | Invoker | `#when-to-use`, `#when-not-to-use` | explanation | Choose Invoker for shared execution policy across Commands, not for one ordinary Promise, continuation-controlled pipelines, or a background worker that physically aborts running operations. | `docs/patterns/invoker.md#when-to-use`, `docs/patterns/invoker.md#when-not-to-use` | `E-INVOKER`, `E-LIMITS` | `P1` |
| CP-013 | Invoker | `#api` | behavior | `limit` stores workload-wide defaults and returns the same Invoker for fluent setup before `parallel` begins execution. | `docs/patterns/invoker.md#api` | `E-INVOKER` | `P1` |
| CP-014 | Invoker | `#api` | behavior | A retry callback receives the failed attempt number starting at `1`, followed by the caught error and the arguments passed to `parallel`. | `docs/patterns/invoker.md#advanced-usage` | `E-LIMITS` | `P1` |
| CP-015 | Invoker | `#behavior` | behavior | Invoker awaits a Command guard, and a false guard produces a fulfilled task whose value is `undefined`. | `docs/patterns/invoker.md#behavior` | `E-INVOKER`, `E-PARALLEL` | `P1` |
| CP-016 | Invoker | `#common-mistakes` | caveat | There is no public `sequential()` method; `limit({ concurrent: 1 }).parallel()` starts Commands one at a time. | `docs/patterns/invoker.md#behavior`, `docs/patterns/invoker.md#common-mistakes` | `E-PARALLEL` | `P1` |
| CP-017 | Invoker | `#advanced-usage` | edge case | An empty Invoker resolves to an empty array, so a dynamic workload needs no separate empty-list branch. | `docs/patterns/invoker.md#advanced-usage` | `E-INVOKER` | `P1` |
| CP-018 | Invoker | `#common-mistakes` | caveat | Timeout and strategy cancellation update task records but do not physically stop an already-started Promise; retrying side effects therefore requires idempotence or an operation-owned cancellation mechanism. | `docs/patterns/invoker.md#common-mistakes` | `E-LIMITS`, `E-STRATEGY` | `P1` |
| CP-019 | Invoker | `#common-mistakes` | caveat | Invoker workload items must be Commands or task records, so arbitrary functions should be adapted with `useCommand` or through the mapping constructor. | `docs/patterns/invoker.md#common-mistakes` | `E-INVOKER` | `P1` |

## Source-only completeness checkpoint

Completed on 2026-09-04 before migration-decision fields were added.

- The baseline commit resolves `README.md` to blob `45f57ab27095e104281ab9e8f73ea747d06d2378`.
- The working `README.md` has the same blob and 905 lines.
- Rows RD-001 through RD-106 were reviewed in source order from line 1 through line 905.
- All 12 Migration Ownership regions contain finer-grained inventory rows. All README headings with meaningful content are represented; the `Errors` heading at line 882 is an empty grouping whose two child sections are represented by RD-105 and RD-106.
- At this checkpoint the inventory table contained only ID, baseline heading, baseline lines, kind, and concise source meaning.

## Migration decision key

`move` preserves the source meaning at the assigned destination, with ordinary copy editing. `rewrite` requires a substantive correction or reframing while preserving the useful source intent. `merge` combines the row into the explanation named by its merge target; a merged item keeps its own row so its meaning remains auditable.

`V0` means the immutable source span was checked, relevant code or tests were located, and the destination assignment was reviewed. It does not claim that destination prose exists yet.

`V1` means the destination prose exists at the recorded anchor, preserves or deliberately corrects the source meaning, and was checked against the named evidence set. U3 through U6 may advance a row to `V1` only after all three conditions hold. The migration is complete only when no row remains at `V0`.

Evidence sets are deliberately source-oriented at this stage:

- `E-PACKAGE`: `package.json` and `src/index.ts`.
- `E-CHAIN-CORE`: `src/index.ts`, `src/chainOfResponsibility/ChainOfResponsibilityStep.ts`, `src/chainOfResponsibility/ChainOfResponsibility.ts`, `src/chainOfResponsibility/test/ChainOfResponsibilityStep.test.ts`, `src/chainOfResponsibility/test/ChainOfResponsibility.Order.test.ts`, and `src/chainOfResponsibility/test/useChain.test.ts`.
- `E-CHAIN-COMPOSE`: `src/chainOfResponsibility/test/ChainOfResponsibility.Order.test.ts` and `src/chainOfResponsibility/test/useChain.test.ts`.
- `E-CHAIN-COND`: `src/index.ts`, `src/chainOfResponsibility/test/useChain.Condition.test.ts`, `src/chainOfResponsibility/test/ConditionalChainOfResponsibility.test.ts`, and `src/chainOfResponsibility/test/ElseChainOfResponsibilityStep.test.ts`.
- `E-COMMAND`: `src/index.ts`, `src/command/Command.ts`, `src/command/useCommand.ts`, `src/command/test/Command.test.ts`, and `src/command/test/useCommand.test.ts`.
- `E-COMPOSE`: `src/index.ts`, `src/chainOfResponsibility/test/useChain.test.ts`, and `src/command/test/useCommand.test.ts`.
- `E-INVOKER`: `src/index.ts`, `src/invoker/Invoker.ts`, `src/invoker/test/createInvoker.test.ts`, and `src/invoker/test/Invoker.execute.test.ts`.
- `E-LIMITS`: `src/invoker/Invoker.ts`, `src/invoker/test/Invoker.execute.test.ts`, `src/invoker/test/Invoker.retries.test.ts`, `src/invoker/test/Invoker.timeout.test.ts`, `src/invoker/test/Invoker.retries.timeout.test.ts`, and `src/invoker/test/Parallel.test.ts`.
- `E-TASKS`: `src/invoker/TInvoker.ts`, `src/invoker/useTask.ts`, `src/invoker/test/useTask.test.ts`, `src/invoker/test/createInvoker.test.ts`, `src/invoker/test/Invoker.taskStatus.test.ts`, and `src/invoker/test/Invoker.taskStatus.Vue.test.ts`.
- `E-STRATEGY`: `src/index.ts` and `src/invoker/strategy/InvokerStrategies.ts`.
- `E-ALL`: `src/index.ts`, `src/invoker/strategy/InvokerStrategies.ts`, and `src/invoker/test/strategy/Invoker.strategy.all.test.ts`.
- `E-ALLSETTLED`: `src/index.ts`, `src/invoker/strategy/InvokerStrategies.ts`, and `src/invoker/test/strategy/Invoker.strategy.allSettled.test.ts`.
- `E-ANY`: `src/index.ts`, `src/invoker/strategy/InvokerStrategies.ts`, and `src/invoker/test/strategy/Invoker.strategy.any.test.ts`.
- `E-RACE`: `src/index.ts`, `src/invoker/strategy/InvokerStrategies.ts`, and `src/invoker/test/strategy/Invoker.strategy.race.test.ts`.
- `E-PARALLEL`: `src/invoker/Invoker.ts`, `src/invoker/test/Invoker.execute.test.ts`, and `src/invoker/test/Parallel.test.ts`.
- `E-ERRORS`: `src/invoker/error/OperationTimeoutError.ts`, `src/invoker/error/OperationCanceledError.ts`, `src/invoker/test/Invoker.timeout.test.ts`, `src/invoker/test/Parallel.test.ts`, `src/invoker/test/strategy/Invoker.strategy.all.test.ts`, `src/invoker/test/strategy/Invoker.strategy.any.test.ts`, and `src/invoker/test/strategy/Invoker.strategy.race.test.ts`.

## Migration completion checkpoint

Completed on 2026-09-04 after rebuilding `README.md` as the package landing page.

- Source-first review covered RD-001 through RD-106 in baseline order against the immutable 905-line README. Every fact, caveat, behavior, and example remains represented at its recorded destination or explicit merge target.
- Destination-first review covered the rebuilt README and all nine canonical pages. Every recorded file and anchor exists, and every merged row's meaning appears in the destination explanation named by its merge target.
- README package identity and license were checked against `package.json`, and all eight badges were checked against the immutable baseline. Its imports were checked against `src/index.ts`; its concurrency behavior and ordered result were checked against `src/invoker/test/Invoker.execute.test.ts` and `src/invoker/test/Parallel.test.ts`; its conditional branch was checked against `src/chainOfResponsibility/test/useChain.Condition.test.ts` and `src/chainOfResponsibility/test/ElseChainOfResponsibilityStep.test.ts`.
- All 106 inventory rows are at `V1`. No source item is pending, unassigned, or dropped.

## Teaching-sequence completion checkpoint

Completed on 2026-09-05 after the Command, Chain of Responsibility, and Invoker pages adopted the beginner-first teaching sequence.

- The dual-baseline review used the immutable README at commit `5c433dac8421718a1f3b6108652275da02418649` and the captured current-page inventory. Source-to-destination review covered RD-003 through RD-064, RD-099 through RD-104, and CP-001 through CP-019; destination-to-source review covered all three final Pattern pages. Every protected meaning remains at its recorded destination or merge owner, and all stable IDs, source spans and anchors, dispositions, evidence sets, merge ownership, snapshots, `V1` states, and `P1` states remain unchanged.
- The three Composition previews have distinct roles: Command demonstrates a guarded Command as a Chain step, Chain of Responsibility assembles reusable Chain fragments, and Invoker runs Chain workflows exposed as Commands in parallel. Each preview remains bounded and points to the complete composing Guide.
- Semantic and source review checked package-root exports and the named Chain, Command, core execution, and Invoker tests. Continuation and result forms, conditional routing, Command guards and property merging, Invoker construction and concurrency, ordered results, retries, per-attempt timeouts, argument forwarding, task routing, and cancellation wording describe supported runtime behavior without deep imports or internal APIs.
- Cold-context review used beginner progression, returning-reader preservation, API accuracy, and authoring-contract lenses. Each page provides a smallest success, decision boundary, primary benefit, ordered feature ladder, genuinely advanced details, actionable mistakes, and a qualified next step; no unresolved material preservation, accuracy, or progression finding remains. The authoring contract matches the implemented Pattern-only structural validator boundary and keeps semantic judgments out of automated keyword rules.
- Under Node 24.13.0, `npm run docs:check` completed without diagnostics and `npm run test:docs` passed all 123 tests. The teaching-sequence work changes no public API, runtime behavior, README, Guide, Reference, website, or Skill package.

## README navigation compatibility

The README navigation update on 2026-12-09 preserves all 39 heading fragments from the immutable baseline: `#design-patterns` and `#description` remain heading anchors, and the other 37 are empty named anchors before the relevant topic entry. Legacy links lead to that entry, which links to the owning canonical page; they do not redirect automatically between files.

| Baseline topic group | Compatibility anchors | Navigation destination |
|---|---:|---|
| Chain construction, nesting, conditions, and Command steps | 8 | [Chain of Responsibility](../patterns/chain-of-responsibility.md) |
| Command construction, properties, guards, and Chain adapters | 6 | [Command](../patterns/command.md) |
| Invoker construction, execution limits, and parallel execution | 7 | [Invoker](../patterns/invoker.md) |
| Task statuses, limits, results, keys, factory, and retrieval | 7 | [Invoker tasks](../reference/invoker-tasks.md) |
| Built-in and custom result strategies | 6 | [Execution strategies](../reference/execution-strategies.md) |
| Operation errors, timeout, and cancellation | 3 | [Operation errors](../reference/operation-errors.md) |

The README reference entries describe task keys and local UUID-shaped identity, `useTask`, `all`, `allSettled`, `any`, `race`, `Operation Timeout`, and `Operation Canceled` in their usage context. Package name, description, and npm keywords are unchanged. Detailed source guidance remains at the existing inventory destinations; stable row IDs and merge ownership are preserved.

The documentation validator indexes these README-only compatibility anchors and checks canonical README destinations and fragments. Its regression tests link every baseline fragment from a canonical page to the actual package README, reject anchors that occur only in examples or comments, catch missing reference destinations and fragments, and reject relative canonical links that would not work in the package README.
