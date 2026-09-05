---
title: Command
description: Encapsulate an asynchronous operation, its state, and an optional execution guard in an object.
type: pattern
order: 2
exports:
  - Command
  - ICommand
  - useCommand
---

# Command

## Overview

Command represents an operation as an object. The code that creates or schedules the command does not need to know how the receiver performs the work, and the operation can carry its own state independently of the caller.

Operation parameters are often supplied when a command is constructed so `execute()` needs no caller context. That is a convention, not a restriction: this implementation also supports arguments passed directly to `execute(...)`, and `useCommand` forwards them to the wrapped function or object method.

## When to use

Use a Command when an operation needs to be stored, passed, guarded, or scheduled independently of the code that invokes it. It is also a useful boundary when an operation carries configuration or must become a step in a larger Chain or a task in an Invoker.

Choose a class when the operation has a stable domain name or benefits from explicit constructor behavior. Choose `useCommand` for a local operation that reads clearly as a function or object.

## When not to use

Do not wrap a local function merely to give it another method name. A Command earns its place when object identity, properties, deferred execution, a guard, or composition creates useful control.

Do not use a Command to own scheduling policy for a workload. When several commands need concurrency limits, retries, timeouts, task state, or result strategies, pass them to an [Invoker](./invoker.md).

## Quick start

### Define a class with explicit constructor state

The classic form declares the operation's properties and initializes them in the constructor. `execute` remains independent of the caller because the value and receiver are already stored on the instance.

```typescript
import { Command } from '@webquarx/design-patterns';

class SetValueCommand extends Command {
    constructor(
        private readonly setValue: (value: string) => string,
        private readonly value: string,
    ) {
        super();
    }

    async execute(): Promise<string> {
        return this.setValue(this.value);
    }
}

const command = new SetValueCommand(
    (value) => value,
    'ready',
);

await command.execute(); // ready
```

### Create a command from a function

For a compact command, pass an asynchronous function to `useCommand`. Arguments supplied to `execute` are forwarded to that function.

```typescript
import { useCommand } from '@webquarx/design-patterns';

const normalize = useCommand(
    async (value: string) => value.trim().toLowerCase(),
);

await normalize.execute('  Ready  '); // ready
```

## API

The primary public exports are:

| Export | Purpose |
|---|---|
| `Command<T>` | Abstract base class. It assigns optional constructor properties and provides a default `canExecute()` that returns `true`. |
| `ICommand` | Public executable shape with `execute(...)` and an optional `canExecute(...)` guard. |
| `useCommand` | Creates or adapts a Command from an execute function, a command object, or a Chain step. |

A `Command` subclass must provide the asynchronous `execute` method:

```typescript
import { Command } from '@webquarx/design-patterns';

class EchoCommand extends Command {
    async execute(value: string): Promise<string> {
        return value;
    }
}
```

`useCommand` supports three forms:

- `useCommand(execute, props?)` wraps an execute function and makes `props` available through `this`.
- `useCommand(command, props?)` uses an object that already provides `execute` and optionally `canExecute`, then merges additional properties into it.
- `useCommand(chainStep)` exposes an existing Chain step through the Command interface. See [composing patterns](../guides/composing-patterns.md#use-a-chain-through-the-command-interface).

## Behavior

### Constructor properties

The generic base class assigns constructor properties to the instance, so a subclass can declare their type without writing each assignment by hand. The assignment is shallow: it supplies TypeScript access to the declared properties and places their current values on the instance, but it does not clone nested values.

### Guards describe whether an adapter may execute

`Command.canExecute()` returns `true` by default. A subclass can override it with a synchronous or asynchronous method, and the guard receives the same execution arguments as `execute` when a Chain or Invoker adapter runs the command.

```typescript
import { Command } from '@webquarx/design-patterns';

type PublishContext = {
    approved: boolean;
    value: string;
};

class PublishCommand extends Command {
    canExecute(context: PublishContext): boolean {
        return context.approved;
    }

    async execute(context: PublishContext): Promise<string> {
        return context.value;
    }
}
```

Calling `command.execute(...)` directly does not call `canExecute(...)`. The guard is consulted by the adapters that run a Command inside a [Chain](./chain-of-responsibility.md) or an [Invoker](./invoker.md), and those adapters await asynchronous guards. If application code invokes a guarded command directly, it must check and await the guard itself.

### Object properties merge with explicit properties

When the first `useCommand` argument is a command object, that object's properties remain available through `this`. Properties passed as the second argument are assigned onto the same object and override object defaults with the same key. The `execute` and `canExecute` keys are the exception: values for those two keys in the second argument are ignored so they cannot replace the command object's methods.

```typescript
import { useCommand } from '@webquarx/design-patterns';

type Defaults = { prefix: string };
type Overrides = { prefix?: string; suffix: string };

const definition = {
    prefix: 'default',
    async execute(this: Defaults & Overrides, value: string) {
        return this.prefix + value + this.suffix;
    },
};

const command = useCommand<Overrides>(definition, {
    prefix: 'custom-',
    suffix: '!',
});

await command.execute('value'); // custom-value!
```

## Composition

A Command can become a guarded step in a Chain, and a Chain can be exposed through the Command interface. The adapters preserve execution arguments but own different continuation behavior. [Composing patterns](../guides/composing-patterns.md) shows both directions and explains where the guard belongs.

An Invoker accepts Commands as workload items and applies execution policy around them. The Command still owns the individual operation; the Invoker owns concurrency, retries, timeouts, task state, and result settlement.

## Advanced usage

### Let the base class assign constructor properties

Pass a property type to `Command<T>` when a class benefits from named behavior but not from repetitive property assignments.

```typescript
import { Command } from '@webquarx/design-patterns';

type SetValueProps = {
    setValue: (value: string) => string;
    value: string;
};

class SetValueCommand extends Command<SetValueProps> {
    async execute(): Promise<string> {
        return this.setValue(this.value);
    }
}

const command = new SetValueCommand({
    setValue: (value) => value,
    value: 'ready',
});

await command.execute(); // ready
```

### Read function properties through `this`

Pass properties as the second `useCommand` argument when a function command needs compact instance state. Use a normal function so the adapter can bind `this` to the command.

```typescript
import { useCommand } from '@webquarx/design-patterns';

type IncrementProps = { amount: number };

const increment = useCommand<IncrementProps>(
    async function (this: IncrementProps, value: number) {
        return value + this.amount;
    },
    { amount: 2 },
);

await increment.execute(3); // 5
```

### Supply `execute` and `canExecute` together

The object form keeps the operation and its guard adjacent. Both methods may be asynchronous.

```typescript
import { useCommand } from '@webquarx/design-patterns';

const command = useCommand({
    execute: async (value: string) => value.toUpperCase(),
    canExecute: async (value: string) => value.length > 0,
});

const value = 'ready';
const allowed = !command.canExecute || await command.canExecute(value);

if (allowed) {
    await command.execute(value); // READY
}
```

When the guard returns `false`, the body above is not called. This explicit check is necessary because the example invokes `execute` directly rather than through a Chain or Invoker.

### Give merged object properties an explicit type

Assign the command definition to a variable when its method needs a `this` type that combines properties from the definition and the second `useCommand` argument.

```typescript
import { useCommand } from '@webquarx/design-patterns';

type Label = { label: string };
type Punctuation = { punctuation: string };

const definition = {
    label: 'Ready',
    async execute(this: Label & Punctuation) {
        return this.label + this.punctuation;
    },
};

const command = useCommand<Punctuation>(definition, { punctuation: '!' });
await command.execute(); // Ready!
```

## Common mistakes

### Expecting direct execution to enforce the guard

`canExecute` is a policy hook, not a wrapper around the `execute` method. A direct call always enters `execute`. Check the guard explicitly, or run the Command through the Chain or Invoker adapter that checks and awaits it.

The following object has a false guard, so guarded execution must skip its body:

```typescript
const command = useCommand({
    execute: async () => 'not reached',
    canExecute: () => false,
});

const allowed = !command.canExecute || await command.canExecute();
if (allowed) {
    await command.execute();
}
```

### Using an arrow function when `this` carries properties

An arrow function keeps the lexical `this` from its surrounding scope. The Command adapter cannot rebind it to the property object. Use a normal `function` expression with an explicit `this` type when the execute function reads command properties.

### Treating every inline object as a TypeScript error

An inline object is valid when its methods use properties TypeScript can infer from that object. Inference becomes awkward when `this` also needs properties supplied by the second argument. In that case, assign the definition to a variable and annotate the method's combined `this` type, as shown in Advanced usage.

### Overwriting class methods through constructor properties

The `Command<T>` base constructor shallowly assigns every supplied property. It does not reject `execute` or `canExecute` keys, so those names can overwrite methods on a class instance at runtime. Exclude method names from the constructor-property type and pass only operation state.

This differs from the object form of `useCommand`: its second property argument deliberately ignores `execute` and `canExecute` keys. The command definition supplied as the first argument still owns those methods.

## Related documentation

Use [choosing a pattern](../guides/choosing-a-pattern.md) to compare Command with Chain of Responsibility and Invoker. Start with [getting started](../guides/getting-started.md) for a smaller function-command example.

Read [Chain of Responsibility](./chain-of-responsibility.md) for ordered pipelines, or [composing patterns](../guides/composing-patterns.md) when a Command and a Chain need to share one workflow.
