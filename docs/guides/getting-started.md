---
title: Getting started
description: Install the package, run a first operation, and choose where to continue.
type: guide
order: 1
---

# Getting started

## Goal

Start with one small executable operation, then choose the pattern that matches the control your application needs. The package provides three related areas: Chain of Responsibility for ordered pipelines, Command for executable operation objects, and Invoker for running command workloads.

## Prerequisites

You need a JavaScript or TypeScript project that can run promises. All public examples import from the package root, so the same code works without depending on the library's internal file layout.

Install the package with your package manager:

```bash
npm install @webquarx/design-patterns
```

## Workflow

Import the operation you need from `@webquarx/design-patterns`. A command created from a function is a compact first use because it keeps the operation and its invocation separate without requiring a class.

```typescript
import { useCommand } from '@webquarx/design-patterns';

const greet = useCommand(async (name: string) => `Hello, ${name}`);

const message = await greet.execute('Ada');
console.log(message); // Hello, Ada
```

From there, select by the control you need rather than by the size of the API:

- Use a [Chain of Responsibility](../patterns/chain-of-responsibility.md) when ordered steps need to pass context, decide whether to continue, or route to another branch.
- Use a [Command](../patterns/command.md) when an operation needs an object identity, properties, a guard, or a reusable place in another workflow.
- Use an [Invoker](../patterns/invoker.md) when commands need sequential or parallel execution, concurrency limits, retries, timeouts, task inspection, or a result strategy.

The [choosing a pattern guide](./choosing-a-pattern.md) develops these distinctions before you commit to an abstraction.

## Examples

The same command can be passed to an Invoker when execution policy becomes part of the problem. Here two independent operations may run in parallel, while the limit keeps at most two active at once.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const commands = ['Ada', 'Grace', 'Linus'].map((name) =>
    useCommand(async () => `Hello, ${name}`));

const messages = await new Invoker(commands)
    .limit({ concurrent: 2 })
    .parallel();
```

Task construction, limits, retries, timeouts, and state inspection are covered in [Invoker tasks](../reference/invoker-tasks.md). Result collection is covered separately in [execution strategies](../reference/execution-strategies.md).

## Common mistakes

Do not import from `src/` or `dist/` paths. Those paths describe the repository or build output, not the stable public entry point. Import public names from `@webquarx/design-patterns`.

Do not assume that calling `command.execute()` checks `command.canExecute()` first. Direct execution calls the command body. Chain and Invoker adapters consult the guard; if you invoke a guarded command yourself, check and await the guard explicitly.

Do not combine all three patterns merely because they compose. Start with the smallest pattern that owns the control problem, then add another only when a separate execution concern appears.

## Next steps

Use [choosing a pattern](./choosing-a-pattern.md) to decide between the three areas. Read [composing patterns](./composing-patterns.md) when one workflow genuinely needs more than one of them.

For API and behavior details, continue with [Chain of Responsibility](../patterns/chain-of-responsibility.md), [Command](../patterns/command.md), or [Invoker](../patterns/invoker.md). Invoker failures and their observable details are described in [operation errors](../reference/operation-errors.md).
