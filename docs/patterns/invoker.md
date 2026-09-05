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

Invoker creates a queue of Commands and owns how that workload is executed. The commands still define the individual operations; the Invoker decides how many may run at once, whether a failed attempt should be retried, how long an attempt may run, and how the workload result settles.

The public execution method is `parallel()`. It can start the whole queue together, cap the number of active commands, or run one command at a time with `concurrent: 1`. Task records make the same execution observable without moving status or result state into the commands themselves.

## When to use

Use an Invoker when several Commands need a shared execution policy. Typical cases include limiting concurrent requests, retrying transient failures, applying per-command timeouts, observing task state, or choosing between fail-fast and collect-every-result behavior.

Invoker is also useful when application data must be turned into a repeatable command workload. Its mapping constructor keeps that conversion next to the scheduling boundary while each generated Command remains independently executable.

## When not to use

Do not add an Invoker for one ordinary Promise when no queue, task state, or execution policy is needed. Calling the operation directly is clearer.

Do not use an Invoker to express an ordered pipeline in which each step controls continuation or changes context for the next step. Use [Chain of Responsibility](./chain-of-responsibility.md) for that workflow. Invoker schedules Commands; it is not a background worker system and it does not physically abort an operation that has already started.

## Quick start

Wrap each operation as a Command, pass the commands to `Invoker`, and use `limit` before starting the workload. This example allows no more than two requests to be active at once while preserving the input order in the returned array.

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

The constructor also accepts one Command or an array that mixes Command subclasses with commands created by `useCommand`.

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

`limit(limits)` stores workload-wide defaults and returns the same Invoker, so it can be chained. `strategy(strategy)` selects result and continuation behavior and also returns the same Invoker. `parallel(...args)` begins execution and forwards every argument to each Command's `canExecute` and `execute` methods.

The available workload limits are:

| Limit | Meaning |
|---|---|
| `concurrent` | Maximum number of active commands. When omitted, every queued command may start without waiting for another to finish. |
| `retries` | A number of total attempts, or an asynchronous decision callback run after a failed attempt. The effective Invoker default is one total attempt. |
| `timeout` | Maximum milliseconds for one command attempt. It is omitted by default. |

A retries callback receives the Command, the number of the failed attempt starting at `1`, the caught error, and the arguments passed to `parallel`. Return `true` to make another attempt or `false` to keep the current failure.

```typescript
import { Invoker } from '@webquarx/design-patterns';

const invoker = new Invoker(commands).limit({
    retries: async (command, attempt, error, requestId: string) => {
        console.warn({ command, attempt, error, requestId });
        return attempt < 3;
    },
});

await invoker.parallel('request-42');
```

Task fields and per-task overrides are described in [Invoker tasks](../reference/invoker-tasks.md). The built-in `all`, `allSettled`, `any`, and `race` choices are described in [execution strategies](../reference/execution-strategies.md).

## Behavior

Calling `parallel()` starts commands in queue order. Without a concurrency limit, all of them may start before any one completes. With `concurrent: 2`, a completed task opens one slot for the next queued task. With `concurrent: 1`, each command finishes before the next starts, which provides sequential execution without a separate `sequential()` method.

The default `all` strategy behaves like `Promise.all` for successful value-producing commands: it resolves values in task order after every task succeeds. The selected strategy may instead keep running after errors, stop after the first success, or settle from the first completed task. See [execution strategies](../reference/execution-strategies.md) for the exact array, scalar, and rejection shapes.

Execution limits apply across the workload, but a task may override its own retries or timeout. Numeric retries count total attempts, not additional retries after the first call. For example, `limit({ retries: 3 })` allows a failing command to run at most three times before its task is rejected.

```typescript
const values = await new Invoker(commands)
    .limit({ retries: 3, timeout: 100 })
    .parallel();
```

Here every failed or timed-out Command may make at most three attempts, and each attempt has a 100 millisecond limit.

Timeout and retries compose per attempt. If an attempt reaches its timeout, that timeout failure is passed through the normal retry policy; another attempt may start until the retry count is exhausted or one succeeds. The observable timeout and cancellation records are detailed in [operation errors](../reference/operation-errors.md).

Before running a Command body, the Invoker checks and awaits its `canExecute` guard. A false guard produces a successful task whose value is `undefined`. Every argument passed to `parallel(...args)` is forwarded to both the guard and the body.

## Advanced usage

When the source data is not already made of Commands, pass an array and a mapping function. The mapper may return either a Command or a task with its own limits and key.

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

An empty Invoker resolves to an empty array. This makes a dynamically built workload safe to execute without a separate empty-list branch.

## Common mistakes

Do not look for a `sequential()` method. There is no such public API. Use `.limit({ concurrent: 1 }).parallel()` when commands must start one at a time.

Do not read numeric `retries` as "retries after the first attempt." The number is the total attempt limit. A value of `3` means the command can run three times in all.

Do not assume timeout or strategy cancellation stops an already-started Promise. The task record may be rejected while the underlying operation continues. Retrying a timed-out side effect can therefore overlap with the earlier attempt; use retry only when the operation is idempotent or has its own cancellation mechanism.

Do not pass arbitrary functions as workload items. Convert each operation to a Command with `useCommand`, or use the mapping constructor to do that conversion consistently.

## Related documentation

- [Getting started](../guides/getting-started.md)
- [Choosing a pattern](../guides/choosing-a-pattern.md)
- [Composing patterns](../guides/composing-patterns.md)
- [Command](./command.md)
- [Invoker tasks](../reference/invoker-tasks.md)
- [Execution strategies](../reference/execution-strategies.md)
- [Operation errors](../reference/operation-errors.md)
