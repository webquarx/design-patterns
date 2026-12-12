---
title: Operation errors
description: Inspect the observable timeout and cancellation failures recorded by Invoker tasks.
type: reference
order: 3
---

# Operation errors

## Overview

Invoker records two operational failures in addition to errors thrown by Commands: a task attempt can reach its timeout, or a strategy can cancel an unfinished task record after deciding to settle the workload.

The concrete error classes are internal implementation details and are not package-root exports. Consumer code can inspect the ordinary Error message and the attached `details` object without importing an internal class or status enum.

## Definitions

| Failure | `message` | `details.code` | `details.description` |
|---|---|---|---|
| Timeout | `Operation Timeout` | `ETIME` | `The task with {task-key} key has reached timeout` |
| Cancellation | `Operation Canceled` | `ECANCEL` | `The task with the key '{task-key}' was canceled` |

In both cases, `details.task` refers to the task record that encountered the operational failure. The descriptions interpolate that task's actual key. For example, timeout on `task-1` produces `The task with task-1 key has reached timeout`, while cancellation produces `The task with the key 'task-1' was canceled`.

## Behavior

A timeout is applied to one Command attempt. When the attempt does not settle within the configured milliseconds, the task receives an error with message `Operation Timeout`, code `ETIME`, its key-specific description, and the task itself in `details.task`. If retries remain, Invoker may start another attempt under the normal retry policy.

Cancellation is a task-record outcome created by result strategies such as fail-fast `all`, first-success `any`, and `race`. When a strategy stops, unfinished task records receive an error with message `Operation Canceled`, code `ECANCEL`, their key-specific description, and the task itself in `details.task`. Because an error is recorded, their status becomes `rejected`.

Already final task records keep their original value or error. A queued task that never started is represented as canceled without invoking its Command. A task that was already pending is also represented as canceled, but its underlying Promise continues independently.

## Examples

Inspect the observable fields rather than importing an internal operation-error class.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

type OperationFailure = Error & {
    details?: {
        code?: string;
        description?: string;
        task?: unknown;
    };
};

const task = {
    key: 'slow-request',
    command: useCommand(async () =>
        await new Promise((resolve) => setTimeout(resolve, 50))),
    timeout: 20,
};

try {
    await new Invoker(task).parallel();
} catch (error) {
    const failure = error as OperationFailure;
    console.log(failure.message); // Operation Timeout
    console.log(failure.details?.code); // ETIME
    console.log(failure.details?.description);
    // The task with slow-request key has reached timeout
}
```

After a fail-fast workload rejects, inspect `invoker.tasks` to distinguish the original Command failure from canceled task records.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const invoker = new Invoker([
    useCommand(async () => {
        throw new Error('request failed');
    }),
    {
        key: 'later-request',
        command: useCommand(async () => 'later'),
    },
]).limit({ concurrent: 1 });

try {
    await invoker.parallel();
} catch {
    const canceled = invoker.tasks[1].result?.error as OperationFailure;
    console.log(canceled.message); // Operation Canceled
    console.log(canceled.details?.code); // ECANCEL
    console.log(canceled.details?.description);
    // The task with the key 'later-request' was canceled
}
```

## Edge cases

Timeout and cancellation do not physically abort an already-started underlying Promise. Timeout uses the first result of the operation and a timer; a later retry can begin while the timed-out operation is still running. Strategy cancellation finalizes the task record, so a later completion from that underlying Promise does not replace the recorded cancellation.

Use retries for timed-out side effects only when repeating the operation is safe, or give the Command its own cooperative cancellation mechanism. Invoker's task record reports the policy outcome; it is not a transport-level abort signal.

## Related documentation

- [Invoker](../patterns/invoker.md)
- [Invoker tasks](./invoker-tasks.md)
- [Execution strategies](./execution-strategies.md)
- [Choosing a pattern](../guides/choosing-a-pattern.md)
