---
title: Command
description: Encapsulate executable operations.
type: pattern
order: 2
exports: [useCommand]
---

# Command

## Overview

Represent an operation.

```ts
const command = useCommand(() => 'done');
await command.execute(); // 'done'
```

The caller can execute the represented work when it is needed.

## When to use

Use it for executable work.

## When not to use

Avoid it for passive data.

## Quick start

```ts
const command = useCommand(() => undefined);
```

## API

Use `useCommand`.

## Behavior

Execution receives arguments.

## Composition

- Combine Command with Chain of Responsibility to guard one step in a workflow.

```ts
const guarded = useCommand(() => 'accepted');
const chain = useChain([guarded]);
```

Read [Composing patterns](../guides/composing-patterns.md).

## Advanced usage

Add guards where needed.

## Common mistakes

Do not assume guards run automatically.

## Related documentation

See [getting started](../guides/getting-started.md).
