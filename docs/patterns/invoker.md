---
title: Invoker
description: Run a workload of commands with concurrency, retry, timeout, task, and result policies.
type: pattern
order: 3
exports:
  - ICreateCommandFunc
  - Invoker
  - TTaskLimits
---

# Invoker

## Overview

An Invoker queues Commands and starts them together or one at a time through one execution boundary.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const loadProfile = useCommand(async () => 'profile');
const loadSettings = useCommand(async () => 'settings');

const results = await new Invoker([
    loadProfile,
    loadSettings,
]).parallel();

console.log(results); // ['profile', 'settings']
```

The Commands keep ownership of their individual operations; the Invoker gives the workload one place to start and one ordered result to await.

## When to use

Use an Invoker when several Commands need a shared execution policy. Typical cases include limiting concurrent requests, retrying transient failures, applying per-command timeouts, observing task state, or choosing between fail-fast and collect-every-result behavior.

Invoker is also useful when application data must be turned into a repeatable command workload. Its mapping constructor keeps that conversion next to the scheduling boundary while each generated Command remains independently executable.

## When not to use

Do not add an Invoker for one ordinary Promise when no queue, task state, or execution policy is needed. Calling the operation directly is clearer.

Do not use an Invoker to express an ordered pipeline in which each step controls continuation or changes context for the next step. Use [Chain of Responsibility](./chain-of-responsibility.md) for that workflow. Invoker schedules Commands; it is not a background worker system and it does not physically abort an operation that has already started.

## Quick start

Once independent operations share an Invoker, add a concurrency cap when starting all of them at once would overwhelm a service. This workload allows no more than two requests to be active at the same time.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const userIds = [1, 2, 3, 4];
const commands = userIds.map((id) =>
    useCommand(async () => {
        const response = await fetch(`/api/users/${id}`);
        return await response.json();
    }));

const users = await new Invoker(commands)
    .limit({ concurrent: 2 })
    .parallel();
```

The first two requests start immediately. Whichever finishes first opens the next available slot for the next queued request. Completion order may differ, but the default result array still follows the original `userIds` order.

The constructor also accepts one Command or an array that mixes Command subclasses with Commands created by `useCommand`.

```typescript
import { Command, Invoker, useCommand } from '@webquarx/design-patterns';

class FirstCommand extends Command {
    async execute(): Promise<string> {
        return 'first';
    }
}

const single = new Invoker(new FirstCommand());
const mixed = new Invoker([
    new FirstCommand(),
    useCommand(async () => 'second'),
]);

await single.parallel(); // ['first']
await mixed.parallel(); // ['first', 'second']
```

## API

The Invoker pattern directly uses these public exports:

| Export | Purpose |
|---|---|
| `Invoker` | Builds task records from one Command, an array of Commands or tasks, or an array plus a command factory. |
| `ICreateCommandFunc` | Public TypeScript shape for the mapping callback used by the two-argument constructor. |
| `TTaskLimits` | Public TypeScript shape for `concurrent`, `retries`, and `timeout` limits. |

`limit(limits)` stores workload-wide defaults, and `strategy(strategy)` selects result and continuation behavior. Both return the same Invoker for fluent setup. `parallel(...args)` begins execution. The read-only `tasks` property exposes the task records created by the constructor.

The available workload limits are:

| Limit | Meaning |
|---|---|
| `concurrent` | Maximum number of active Commands. When omitted, every queued Command may start without waiting for another to finish. |
| `retries` | A number of total attempts, or an asynchronous decision callback after a failed attempt. The effective Invoker default is one total attempt. |
| `timeout` | Maximum milliseconds for one Command attempt. It is omitted by default. |

Task fields and per-task overrides are described in [Invoker tasks](../reference/invoker-tasks.md). The built-in `all`, `allSettled`, `any`, and `race` choices are described in [execution strategies](../reference/execution-strategies.md).

## Behavior

### Queue and concurrency

Calling `parallel()` starts Commands in queue order. Without a concurrency limit, all of them may start before any one completes. With `concurrent: 2`, a completed task opens one slot for the next queued task. With `concurrent: 1`, each Command finishes before the next starts, which provides sequential execution without a separate `sequential()` method.

### Ordered default results

Finishing first does not move a value earlier in the default result array. When every task succeeds, the default `all` strategy waits for the workload and resolves values in task order; it rejects on the first failure. Without a concurrency limit, that behavior is equivalent to `Promise.all` over the Commands. A different strategy may keep running after failures, stop after the first success, or settle from the first completed task; see [execution strategies](../reference/execution-strategies.md) for the exact array, scalar, and rejection shapes.

### Numeric retries

Use a numeric retry limit when a transient failure should repeat the same Command without putting a retry loop inside it.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

let attempts = 0;
const save = useCommand(async () => {
    attempts += 1;
    if (attempts < 3) throw new Error('try again');
    return 'saved';
});

const values = await new Invoker(save)
    .limit({ retries: 3 })
    .parallel();

console.log(values); // ['saved']
```

Here `retries: 3` means three total attempts, not the first attempt plus three more. Invoker-wide limits apply to the workload, but a task record may override its own retries or timeout.

### Timeout per attempt

A timeout limits one attempt, not the complete retry sequence. Building on the Command above, the following policy gives each of its possible three attempts 100 milliseconds.

```typescript
const values = await new Invoker(save)
    .limit({ retries: 3, timeout: 100 })
    .parallel();
```

If an attempt reaches the timeout, it produces an `Operation Timeout` failure that goes through the normal retry policy. Another attempt may start until the total-attempt limit is exhausted or one succeeds. Observable timeout and cancellation records are detailed in [operation errors](../reference/operation-errors.md).

### Awaited guards

Before running a Command body, the Invoker checks and awaits its `canExecute` guard. A guard that resolves to `false` produces a successful task whose value is `undefined`; it does not reject the workload.

### Forwarded arguments

Every argument passed to `parallel(...args)` is forwarded to each Command's `canExecute` and `execute` methods. If a failed Command uses a retry callback, that callback receives the same arguments after its command, attempt, and error parameters.

## Composition

An Invoker can schedule a complete workflow without taking ownership of the order inside that workflow:

- **Chain of Responsibility + Command + Invoker:** Expose each ordered Chain as a Command so one Invoker can start independent workflows in parallel and collect one result per workflow.

```typescript
import { Invoker, useChain, useCommand } from '@webquarx/design-patterns';

const prepare = useCommand(useChain([
    (next, id: string) => next(`${id}:validated`),
    (next, id: string) => next(`${id}:prepared`),
]));
const archive = useCommand(useChain([
    (next, id: string) => next(`${id}:loaded`),
    (next, id: string) => next(`${id}:archived`),
]));

const results = await new Invoker([prepare, archive])
    .parallel('order-42');
console.log(results);
// ['order-42:validated:prepared', 'order-42:loaded:archived']
```

Each Chain still owns its internal step order. The Command boundary makes each workflow executable, and the Invoker starts both workflows together while returning their results in task order.

[Continue with composing patterns](../guides/composing-patterns.md) for chain nesting and appending, Command adaptation, conditional ownership, and the boundary where Invoker execution policy begins.

## Advanced usage

### Map source data into Commands

When source data is not already made of Commands, pass an array and a mapping function. The mapper may return either a Command or a task with its own limits and key.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const jobs = [
    { id: 'a', delay: 20 },
    { id: 'b', delay: 10 },
    { id: 'c', delay: 30 },
];

const invoker = new Invoker(jobs, (job) => ({
    command: useCommand(async () => {
        await new Promise((resolve) => setTimeout(resolve, job.delay));
        return job.id;
    }),
    key: job.id,
}));

const ids = await invoker
    .limit({ concurrent: 2 })
    .parallel(); // ['a', 'b', 'c']
```

### Decide retries from the failure

Use a retry callback when the error or execution arguments should determine whether another attempt is appropriate. The asynchronous callback runs after a failed attempt and returns `true` to try again or `false` to keep that failure.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const loadJob = useCommand(async (requestId: string) => {
    const response = await fetch(`/api/jobs/${requestId}`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
});

const jobs = await new Invoker(loadJob).limit({
    retries: async (command, attempt, error, requestId: string) => {
        console.warn({ command, attempt, error, requestId });
        return attempt < 3;
    },
}).parallel('request-42');
```

The first callback receives `attempt === 1`. In this example, a third failed attempt returns `false`, so the task rejects with that failure instead of starting a fourth attempt.

### Empty workloads

An empty Invoker resolves to an empty array. This makes a dynamically built workload safe to execute without a separate empty-list branch.

## Common mistakes

Do not look for a `sequential()` method. There is no such public API. Use `.limit({ concurrent: 1 }).parallel()` when Commands must start one at a time.

Do not read numeric `retries` as "retries after the first attempt." The number is the total attempt limit. A value of `3` means the Command can run three times in all.

Do not assume timeout or strategy cancellation stops an already-started Promise. The task record may be rejected while the underlying operation continues. Retrying a timed-out side effect can therefore overlap with the earlier attempt; use retry only when the operation is idempotent or has its own cancellation mechanism.

Invoker workload items must be Commands or task records. Do not pass arbitrary functions directly; adapt each operation with `useCommand`, or use the mapping constructor to do that conversion consistently.

## Related documentation

Use [Invoker tasks](../reference/invoker-tasks.md) next when you need stable keys, live statuses, results, or per-task limit overrides.

Continue to [execution strategies](../reference/execution-strategies.md) when the default ordered, fail-fast result is not the settlement behavior your workload needs. Read [operation errors](../reference/operation-errors.md) before presenting timeout or cancellation details to callers.

For the broader decision boundary, compare [Command](./command.md), [Chain of Responsibility](./chain-of-responsibility.md), and Invoker in [choosing a pattern](../guides/choosing-a-pattern.md). [Getting started](../guides/getting-started.md) provides a shorter end-to-end introduction.
