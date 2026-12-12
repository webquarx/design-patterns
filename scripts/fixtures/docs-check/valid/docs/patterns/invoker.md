---
title: Invoker
description: Coordinate command execution.
type: pattern
order: 3
exports:
  - Invoker
  - ITask
  - parallel
---

# Invoker

## Overview

Coordinate commands.

~~~ts
const invoker = new Invoker([firstCommand, secondCommand]);
await invoker.parallel();
~~~

The operations can run together through one coordinator.

## When to use

Use it for managed execution.

## When not to use

Avoid it for one synchronous call.

## Quick start

~~~ts
const invoker = new Invoker();
~~~

## API

Use `Invoker`.

## Behavior

Tasks expose status.

## Composition

- Combine Invoker with Command to coordinate several executable operations.
- Combine Invoker with Chain of Responsibility to run complete workflows together.

```ts
const invoker = new Invoker([firstWorkflow, secondWorkflow]);
await invoker.parallel();
```

Read [Composing patterns](../guides/composing-patterns.md).

## Advanced usage

Choose a strategy.

## Common mistakes

Respect concurrency limits.

## Related documentation

See [Invoker tasks](../reference/invoker-tasks.md).
