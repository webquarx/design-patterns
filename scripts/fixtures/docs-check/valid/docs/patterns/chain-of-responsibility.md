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

Compose with [Command](command.md).

## Common mistakes

Do not precompute conditions.

## Related documentation

See [choosing a pattern](../guides/choosing-a-pattern.md).
