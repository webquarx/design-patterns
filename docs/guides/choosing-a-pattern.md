---
title: Choosing a pattern
description: Choose Chain, Command, or Invoker from the execution problem you need to solve.
type: guide
order: 2
---

# Choosing a pattern

## Goal

Choose the smallest abstraction that owns the execution problem. Chain of Responsibility, Command, and Invoker can work together, but each one controls a different part of a workflow.

## Prerequisites

Describe the work in ordinary application terms first: which operations run, whether their order matters, what can prevent execution, and whether several operations must be scheduled together. If you have not used the package yet, begin with [getting started](./getting-started.md).

## Workflow

Use the first row that describes the control you actually need.

| Problem | Choose | Why |
|---|---|---|
| Several steps must run in order and pass or transform the same context. A step may continue, stop, or select a branch. | [Chain of Responsibility](../patterns/chain-of-responsibility.md) | The chain makes step order and contextual routing explicit. |
| One operation needs to be stored as an object, carry properties, expose a guard, or be reused inside another workflow. | [Command](../patterns/command.md) | The command separates the operation from the code that decides when and where to run it. |
| A workload of commands needs sequential or parallel execution, concurrency limits, retries, timeouts, task inspection, or a result strategy. | [Invoker](../patterns/invoker.md) | The Invoker owns execution policy for the workload while commands own the individual operations. |

The absence of one of these constraints is useful evidence too:

- Avoid a Chain when ordinary function composition already expresses a fixed sequence and no step needs continuation or conditional routing.
- Avoid a Command when a local function will be called once and does not need properties, a guard, deferred execution, or composition.
- Avoid an Invoker for one promise or as a general-purpose worker pool. It schedules commands and task records; it does not turn arbitrary application code into background work.

## Examples

Choose a Chain when a later decision must read context changed by an earlier step. Pass the condition as a function so it reads the current value when the branch is reached.

```typescript
import { useChain } from '@webquarx/design-patterns';

const pipeline = useChain([
    (next, context: { accepted: boolean }) => {
        context.accepted = true;
        return next(context);
    },
    {
        chain: (next, context) => next(context),
        canExecute: (context) => context.accepted,
    },
]);
```

Choose a Command when the operation needs its own state or reusable identity.

```typescript
import { useCommand } from '@webquarx/design-patterns';

const increment = useCommand<{ amount: number }>(
    async function (this: { amount: number }, value: number) {
        return value + this.amount;
    },
    { amount: 2 },
);

await increment.execute(3); // 5
```

Choose an Invoker when the commands are already defined and the remaining question is how to run the workload.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const commands = [1, 2, 3].map((value) =>
    useCommand(async () => value * 2));

const values = await new Invoker(commands)
    .limit({ concurrent: 2 })
    .parallel();
```

An Invoker may also apply per-task retries and timeouts, expose task state, and collect results through `all`, `allSettled`, `any`, or `race`. See [Invoker tasks](../reference/invoker-tasks.md) and [execution strategies](../reference/execution-strategies.md) before choosing those policies.

## Common mistakes

Do not choose from the pattern name alone. “Pipeline” suggests a Chain only when steps control continuation or routing; “operation” suggests a Command only when representing it as an object creates useful control.

Do not use Invoker to hide an unclear operation boundary. Define commands first, then let the Invoker handle workload policy. Retry and timeout failures remain observable and are described in [operation errors](../reference/operation-errors.md).

Do not precompute a Chain condition when earlier steps can change its context. A boolean captured before execution is stale by the time the conditional step runs. Use a function-valued `canExecute` that receives the current execution arguments.

## Next steps

Read the selected pattern page: [Chain of Responsibility](../patterns/chain-of-responsibility.md), [Command](../patterns/command.md), or [Invoker](../patterns/invoker.md).

When two responsibilities are both present, use [composing patterns](./composing-patterns.md) to connect them at a clear boundary. Typical combinations are a Command inside a Chain, a Chain exposed through the Command interface, or an Invoker scheduling commands that each run a pipeline.
