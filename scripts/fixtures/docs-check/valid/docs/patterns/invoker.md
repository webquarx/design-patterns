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

Compose with [Command](command.md).

## Advanced usage

Choose a strategy.

## Common mistakes

Respect concurrency limits.

## Related documentation

See [Invoker tasks](../reference/invoker-tasks.md).
