---
title: Chain of Responsibility
description: Build conditional sequential pipelines.
type: pattern
order: 1
exports:
  - useChain
---

# Chain of Responsibility

## Overview

Pass context through steps.

```ts
const chain = useChain([(value) => value + 1]);
await chain.execute(1); // 2
```

Each step can continue the same workflow with its result.

## When to use

Use it for conditional pipelines.

## When not to use

Avoid it for unrelated work.

## Quick start

    const chain = useChain();

## API

Use `useChain`.

## Behavior

Steps run in order.

## Composition

- Combine Chain of Responsibility with [Command](command.md) to reuse guarded operations as steps.

```ts
const command = useCommand(() => 'accepted');
const chain = useChain([command]);
```

Read [Composing patterns](../guides/composing-patterns.md).

## Common mistakes

Do not precompute conditions.

## Related documentation

See [choosing a pattern](../guides/choosing-a-pattern.md).
