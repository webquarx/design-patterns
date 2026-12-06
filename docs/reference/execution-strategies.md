---
title: Execution strategies
description: Choose how an Invoker continues after each task and how its workload result settles.
type: reference
order: 2
exports:
  - all
  - allSettled
  - any
  - race
---

# Execution strategies

## Overview

An execution strategy answers two questions after a task settles: should the Invoker start more queued tasks, and how should the workload Promise resolve or reject? `all` is the default. Select another strategy with `.strategy(...)`; the method returns the same Invoker for chaining.

The package exports `all`, `allSettled`, `any`, and `race` as named values from `@webquarx/design-patterns`. Consumer code does not need an `InvokerStrategies` object or a deep import.

A custom strategy may inspect each settled task and decide whether result-dependent work should continue when none of the four built-in policies fits.

## Definitions

| Strategy | Continuation | Successful result | Failure result |
|---|---|---|---|
| `all` | Continue until one task fails. | Array of successful values in task order. | Reject with the first task error. |
| `allSettled` | Continue after both success and failure until every task settles. | Array of task result objects containing `value` or `error`. | Task failures stay in result objects; they do not reject the workload Promise. |
| `any` | Continue after failures and stop after the first success. | Scalar value from the first successful task. | Reject with an `AggregateError` containing all task errors when none succeeds. |
| `race` | Stop after the first settled task. | Scalar value when that task succeeds. | Reject with that task's error when it fails. |

A custom strategy is a function called with each newly settled task. It returns `runNext`, which controls whether more queued tasks may start, and a `settle` string that selects the result collector:

| `settle` value | Settlement behavior |
|---|---|
| `all` | Resolve with every task's `{ value }` or `{ error }` result object. |
| `error` | Reject with the first non-cancellation error, or a cancellation error when no other error exists. |
| `aggregateError` | Reject with an `AggregateError` containing the recorded task errors. |
| `successful` | Resolve with the first successful scalar value. |
| `aggregateSuccessful` | Resolve with an array of successful values. |

These are runtime settlement modes. TypeScript requires an internal string enum for `settle`, so raw string literals do not satisfy the callback type. The enum is not a package-root export; adapt a built-in strategy's decision to retain its correctly typed settlement value.

## Behavior

### `all`

`all` is the default and is closest to `Promise.all`. Once every task succeeds, it resolves the collected values in task order. When a task fails, it rejects with the first non-cancellation error and marks remaining unfinished task records as canceled.

### `allSettled`

`allSettled` waits for every task and resolves even when some tasks fail. Each array entry is the task's result object, such as `{ value: 20 }` or `{ error }`. A timeout error therefore appears in the corresponding `error` field. Because this strategy keeps running, it does not create cancellation records in response to ordinary task failures.

### `any`

`any` resolves the first successful task's scalar value and marks remaining unfinished task records as canceled. If every task fails, it rejects with an `AggregateError`; the error's `errors` array contains the individual task errors and its message is `No Task in Invoker was resolved`.

### `race`

`race` settles from the first completed task. It resolves that task's scalar value on success or rejects with its error on failure, then marks other unfinished task records as canceled. A failed race does not return the Error as a fulfilled value.

When concurrency is unlimited, every Command may already have started before a strategy receives the first settled task. Stopping continuation still updates unfinished task records, but it does not physically abort their underlying Promises. A concurrency limit gives `runNext` a chance to prevent queued tasks from starting.

## Examples

These examples use two small Promise helpers:

```typescript
function resolveAfter(value: number, milliseconds: number): Promise<number> {
    return new Promise((resolve) => setTimeout(resolve, milliseconds, value));
}

function rejectAfter(message: string, milliseconds: number): Promise<never> {
    return new Promise((resolve, reject) => {
        setTimeout(() => reject(new Error(message)), milliseconds);
    });
}
```

### Collect every successful value with `all`

```typescript
import { all, Invoker, useCommand } from '@webquarx/design-patterns';

const invoker = new Invoker([
    useCommand(async () => await resolveAfter(10, 10)),
    useCommand(async () => await resolveAfter(20, 20)),
]);

const values = await invoker
    .strategy(all)
    .parallel();

console.log(values); // [10, 20]
```

### Retain errors with `allSettled`

```typescript
import { allSettled, Invoker, useCommand } from '@webquarx/design-patterns';

const invoker = new Invoker([
    useCommand(async () => await rejectAfter('rejected', 10)),
    useCommand(async () => await resolveAfter(20, 20)),
]);

const results = await invoker
    .strategy(allSettled)
    .parallel();

// [{ error: Error('rejected') }, { value: 20 }]
console.log(results);
```

### Resolve the first success with `any`

```typescript
import { any, Invoker, useCommand } from '@webquarx/design-patterns';

const invoker = new Invoker([
    useCommand(async () => await rejectAfter('first failed', 10)),
    useCommand(async () => await resolveAfter(20, 20)),
    useCommand(async () => await resolveAfter(30, 30)),
]);

const value = await invoker
    .strategy(any)
    .parallel();

console.log(value); // 20
```

If every Command rejects, the `await` above rejects with an `AggregateError` instead of resolving an array.

### Settle from the first completion with `race`

The first race rejects because its failure completes before the success. The error is thrown by `await`; it is not returned as `value`.

```typescript
import { Invoker, race, useCommand } from '@webquarx/design-patterns';

const failingRace = new Invoker([
    useCommand(async () => await rejectAfter('first failed', 10)),
    useCommand(async () => await resolveAfter(20, 20)),
]);

await failingRace
    .strategy(race)
    .parallel(); // rejects with Error('first failed')
```

When the first completion succeeds, `race` resolves its scalar value.

```typescript
import { Invoker, race, useCommand } from '@webquarx/design-patterns';

const successfulRace = new Invoker([
    useCommand(async () => await rejectAfter('late failure', 30)),
    useCommand(async () => await resolveAfter(10, 10)),
    useCommand(async () => await resolveAfter(20, 20)),
]);

const value = await successfulRace
    .strategy(race)
    .parallel();

console.log(value); // 10
```

### Define a custom strategy

Use a wrapper when every result should still be collected but each completed task also needs to be reported. Reusing `allSettled` keeps its continuation and settlement policy.

```typescript
import { allSettled, Invoker, ITask, useCommand } from '@webquarx/design-patterns';

const reportEveryResult = (task: ITask) => {
    console.log('Completed:', task.result);
    return allSettled(task);
};

const commands = [
    useCommand(async () => 'ready'),
    useCommand(async () => { throw new Error('unavailable'); }),
];
const results = await new Invoker(commands)
    .strategy(reportEveryResult)
    .parallel();

console.log(results); // [{ value: 'ready' }, { error: Error('unavailable') }]
```

Each completion is logged, and the workload resolves with both result objects even though one task fails.

## Edge cases

An empty workload resolves to `[]` before a strategy callback can receive a task. This is true for the built-in strategies, including `any` and `race`.

For a non-empty workload, `any` rejects with an `AggregateError` only after every task has failed. Its `errors` array contains the individual task errors.

At runtime, `any` and `race` resolve scalar values even though the current `parallel()` TypeScript declaration is array-shaped. Account for the selected strategy's actual result shape when consuming it.

The successful-value collectors do not preserve every `undefined` result: `all` omits `undefined` values, and the scalar collector used by `any` and `race` does not reliably select falsy values such as `0`, `false`, or `''`. Avoid relying on those values with the current implementation when the exact result is significant.

## Related documentation

- [Invoker](../patterns/invoker.md)
- [Invoker tasks](./invoker-tasks.md)
- [Operation errors](./operation-errors.md)
- [Choosing a pattern](../guides/choosing-a-pattern.md)
