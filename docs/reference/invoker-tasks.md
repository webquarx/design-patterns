---
title: Invoker tasks
description: Define Invoker task state, results, keys, limits, and observable lifecycle behavior.
type: reference
order: 1
exports:
  - ITask
  - TRetries
  - TTaskLimits
  - useTask
---

# Invoker tasks

## Overview

An Invoker turns every Command into a task record. Use an explicit task when you need to observe execution status, retain a result, provide a stable key, or override the Invoker's workload-wide retry or timeout policy.

The `command` field is required. Every other task field is optional when the task is passed to `Invoker`; the constructor fills the task state needed for execution.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const task = {
    command: useCommand(async () => 'ready'),
};

const invoker = new Invoker(task);
```

## Definitions

The task-related public exports are `ITask`, `TRetries`, `TTaskLimits`, and `useTask`.

| Field | Definition |
|---|---|
| `command` | The Command executed for this task. |
| `key` | A caller-provided string or number, or a generated UUID-shaped string. |
| `retries` | A numeric total-attempt limit or an asynchronous retry callback for this task. |
| `timeout` | Maximum milliseconds for each attempt of this task. |
| `status` | Observable lifecycle value: `idle`, `pending`, `fulfilled`, or `rejected`. |
| `result.value` | Value returned by a successfully executed Command. |
| `result.error` | Error caught while executing a failed Command. |

Before completion, both `result.value` and `result.error` are `undefined`. `useTask` supplies the executable task shape immediately: it retains the Command, generates a key, sets `status` to `idle`, and creates the empty result object. When omitted, `retries` and `timeout` remain `undefined` at the factory boundary.

```typescript
import { useCommand, useTask } from '@webquarx/design-patterns';

const command = useCommand(async () => 'ready');
const task = useTask(command);

console.log(task);
// {
//   command,
//   key: 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx',
//   status: 'idle',
//   retries: undefined,
//   timeout: undefined,
//   result: { error: undefined, value: undefined }
// }
```

The factory value is distinct from execution policy. An Invoker normalizes its workload retry setting to at least one total attempt even when `useTask` leaves `task.retries` undefined.

## Behavior

A task begins as `idle`, changes to `pending` when its Command starts, then becomes `fulfilled` when execution returns a value or `rejected` when execution records an error. A strategy cancellation is also an error result, so a canceled task record has `rejected` status.

Task-specific `retries` and `timeout` values override the corresponding values supplied through `Invoker.limit`. A bare Command inherits the Invoker-wide values. Numeric retries count all attempts, while the callback receives the current failed attempt, its error, and the execution arguments before deciding whether another attempt should start.

Invoker mutates the original task object's `status` and `result` fields. This makes a task passed through a state-observation library such as Vue or MobX observable throughout execution.

The `invoker.tasks` getter is available before, during, and after execution. Its TypeScript type is `ReadonlyArray<ITask>`, but the getter returns the live backing array rather than a copy. The readonly type prevents array-level mutation in ordinary TypeScript code; individual task records still change as they run.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const invoker = new Invoker([1, 2, 3], (value) =>
    useCommand(async () => value * 2));

invoker.tasks.forEach((task) => console.log(task.key, task.status));
await invoker.parallel();
invoker.tasks.forEach((task) => console.log(task.key, task.status));
```

## Examples

### Override workload limits for selected tasks

The first Command inherits both workload defaults. The next two tasks replace retries with a number or callback, and the last task replaces the timeout.

```typescript
import { ICommand, Invoker, useCommand } from '@webquarx/design-patterns';

const commands = [
    useCommand(async () => 'uses workload limits'),
    {
        command: useCommand(async () => 'up to four attempts'),
        retries: 4,
    },
    {
        command: useCommand(async () => 'callback decides'),
        retries: async (command: ICommand, attempt: number, error: unknown, requestId: string) => {
            console.warn({ command, attempt, error, requestId });
            return attempt < 3;
        },
    },
    {
        command: useCommand(async () => 'four-second timeout'),
        timeout: 4_000,
    },
];

await new Invoker(commands)
    .limit({ retries: 3, timeout: 3_000 })
    .parallel('request-42');
```

### Observe a task through Vue

Because Invoker updates the same object, a reactive task reports its lifecycle transitions without polling a separate result store.

```typescript
import { reactive, watchEffect } from 'vue';
import { Invoker, useCommand, useTask } from '@webquarx/design-patterns';

const task = reactive(useTask({
    command: useCommand(async () => 'ready'),
    retries: 3,
}));

watchEffect(() => {
    console.log(task.status, task.result);
});

await new Invoker(task).parallel();
// idle -> pending -> fulfilled
```

A task key can also provide a stable list key to a UI framework:

```vue
<ul>
  <li v-for="task in tasks" :key="task.key">{{ task.status }}</li>
</ul>
```

Callers may provide their own key while mapping data to tasks.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const invoker = new Invoker([1, 2, 3], (item) => ({
    command: useCommand(async () => item),
    key: item,
}));
```

## Edge cases

Generated keys use a UUID-shaped algorithm based on `Math.random`, without a cryptographic dependency. They are intended for local task identity and UI list keys, not security-sensitive identifiers.

The implementation generates a replacement whenever the supplied key is falsy, not only when it is absent. A key of `0` or `''` is therefore replaced. Supply a non-empty string or nonzero number when the application must retain its own key.

The same factory normalization treats omitted retry and timeout fields as `undefined`. Effective workload retries are applied later by Invoker, which guarantees at least one total attempt.

## Related documentation

- [Invoker](../patterns/invoker.md)
- [Execution strategies](./execution-strategies.md)
- [Operation errors](./operation-errors.md)
- [Composing patterns](../guides/composing-patterns.md)
