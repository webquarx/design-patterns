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

Command turns an operation into an object, separating the sender that requests the work from the receiver that performs it. Its smallest subclass only needs to implement the asynchronous `execute` method because the base class already supplies a guard that allows execution by default.

```typescript
import { Command } from '@webquarx/design-patterns';

class EchoCommand extends Command {
    async execute(value: string): Promise<string> {
        return value;
    }
}

await new EchoCommand().execute('ready'); // ready
```

That is everything the smallest Command subclass must define. Once the operation has an object form, it can also keep its own values and be passed, stored, guarded, or scheduled independently of the caller.

## When to use

Use a Command when an operation needs to travel with its data. This is useful when the operation must be created now and executed later, passed to another part of the application, checked before execution, or reused in a larger workflow.

Start with a class when the operation has a clear name in the application. Use `useCommand` when a small local operation reads more clearly as a function or object.

## When not to use

Do not wrap a function only to give it an `execute` method. A Command earns its place when keeping data, delaying execution, adding a guard, or passing the operation to another pattern makes the calling code simpler.

Do not use a Command to own scheduling policy for a workload. When several commands need concurrency limits, retries, timeouts, task state, or result strategies, pass them to an [Invoker](./invoker.md).

## Quick start

### Keep operation values on the command

Commands commonly receive their values during construction. The caller can then execute the operation without rebuilding its context each time.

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

This is an ordinary TypeScript constructor: every property is declared and assigned explicitly. The library can remove that repeated setup.

### Let Command create the properties

Pass a property description to `Command<T>`, then construct the command with one object. The base class copies that object's properties onto the command instance and TypeScript makes them available through `this`.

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

The behavior is the same as in the previous example, but the class needs no property declarations, constructor parameters, or assignments. This is the main convenience of the generic `Command<T>` form.

### Use a function for a small command

When a class would add no useful name or state, pass an asynchronous function to `useCommand`. Arguments supplied to `execute` are forwarded to that function.

```typescript
import { useCommand } from '@webquarx/design-patterns';

const normalize = useCommand(
    async (value: string) => value.trim().toLowerCase(),
);

await normalize.execute('  Ready  '); // ready
```

## API

There are two common ways to create a command. Extend `Command` for a named class, or call `useCommand` for a compact function or object. `ICommand` is the shared public shape used when code only needs something executable.

| Export | Purpose |
|---|---|
| `Command<T>` | Abstract base class for a named Command. It can assign constructor properties and provides a default `canExecute()` that returns `true`. |
| `useCommand` | Creates a Command from an execute function, a command object, or a Chain step. |
| `ICommand` | Describes an object with `execute(...)` and an optional `canExecute(...)` guard. |

## Behavior

Operation values are often supplied when the command is constructed so `execute()` needs no arguments. That is a convention, not a restriction: this implementation also accepts arguments passed directly to `execute(...)`.

### Constructor properties

The generic base class assigns constructor properties to the instance, as shown in Quick start. The assignment is shallow: it places the current property values on the command but does not clone nested objects or arrays.

### Read function properties through `this`

The function form of `useCommand` can keep properties too. Pass them as the second argument and use a normal function so the adapter can bind `this` to the command.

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

### Guards describe whether an adapter may execute

After the operation itself works, add `canExecute` when another pattern needs to decide whether it may run. The method returns `true` by default. A subclass can override it with a synchronous or asynchronous method, and the guard receives the same arguments as `execute` when a Chain or Invoker runs the command.

```typescript
import { Command } from '@webquarx/design-patterns';

type PublishContext = {
    approved: boolean;
    value: string;
};

class PublishCommand extends Command {
    canExecute(context?: PublishContext): boolean {
        return context?.approved ?? false;
    }

    async execute(context: PublishContext): Promise<string> {
        return context.value;
    }
}
```

The context parameter is optional because the base `Command.canExecute()` declaration takes no arguments. This keeps the override compatible with the base class; without a context, this guard returns `false`. Chain and Invoker adapters still forward the execution arguments to the guard.

Calling `command.execute(...)` directly does not call `canExecute(...)`. The guard is consulted by the adapters that run a Command inside a [Chain](./chain-of-responsibility.md) or an [Invoker](./invoker.md), and those adapters await asynchronous guards. If application code invokes a guarded command directly, it must check and await the guard itself.

### Supply `execute` and `canExecute` together

The object form of `useCommand` keeps the operation and its guard adjacent. Both methods may be asynchronous.

The function and object overloads of `useCommand` infer a `Command<T>` whose declared `canExecute()` takes no arguments, even when the supplied guard expects them. Annotate the result as the public `ICommand` type when calling the guard directly with execution arguments. Its optional `canExecute(...)` signature accepts those arguments; check that the guard exists and await its result, as below.

```typescript
import { type ICommand, useCommand } from '@webquarx/design-patterns';

const command: ICommand = useCommand({
    execute: async (value: string) => value.toUpperCase(),
    canExecute: async (value: string) => value.length > 0,
});

const value = 'ready';
const allowed = !command.canExecute || await command.canExecute(value);

if (allowed) {
    await command.execute(value); // READY
}
```

The explicit check is necessary because this example invokes `execute` directly. A Chain or Invoker performs the same guard check through its Command adapter.

## Composition

A Command can participate in a larger workflow without taking ownership of that workflow:

- **Command + Chain:** Put a guarded Command in a Chain when earlier steps prepare its input or decide whether it may run.
- **Chain + Command:** Expose a complete Chain through the Command interface when the caller should see one executable operation instead of its internal steps.
- **Command + Invoker:** Pass Commands, including wrapped Chains, to an Invoker when several operations need parallel execution, retries, timeouts, or result settlement.

```typescript
import { useChain, useCommand } from '@webquarx/design-patterns';

const events: string[] = [];
const publish = useCommand({
    execute: async () => events.push('published'),
    canExecute: (approved: boolean) => approved,
});

const workflow = useChain([publish]);
await workflow.execute(false);
await workflow.execute(true);
console.log(events); // ['published']
```

[Continue with composing patterns](../guides/composing-patterns.md) for complete examples and the rules that determine which pattern owns the operation, order, and execution policy.

## Advanced usage

### Merge object properties

When the first `useCommand` argument is a command object, that object's properties remain available through `this`. Properties passed as the second argument are assigned onto the same object and override object defaults with the same key.

Assign the command definition to a variable when its method needs an explicit `this` type that combines properties from both objects.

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

The `execute` and `canExecute` keys are the exception to normal merging: values for those keys in the second argument are ignored, so they cannot replace the command object's methods.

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

Method-only inline definitions, such as the guard example above, are valid. A fresh inline object containing operation state can fail excess-property checks and contextual `this` typing with the current overloads. For example, `useCommand({ foo: 'test', async execute() { return this.foo; } })` fails with TypeScript 5.1.6 even without a second argument. Assign the definition to a variable, then pass it to `useCommand` so TypeScript can infer the object's own properties. If `this` also needs properties supplied by the second argument, annotate the method's combined `this` type, as shown in Advanced usage.

### Overwriting class methods through constructor properties

The `Command<T>` base constructor shallowly assigns every supplied property. It does not reject `execute` or `canExecute` keys, so those names can overwrite methods on a class instance at runtime. Exclude method names from the constructor-property type and pass only operation state.

This differs from the object form of `useCommand`: its second property argument deliberately ignores `execute` and `canExecute` keys. The command definition supplied as the first argument still owns those methods.

## Related documentation

Use [choosing a pattern](../guides/choosing-a-pattern.md) when it is not yet clear whether the operation needs a Command, a Chain, or an Invoker. Start with [getting started](../guides/getting-started.md) for a shorter workflow built from function commands.

Read [Chain of Responsibility](./chain-of-responsibility.md) when operations must run in order and share context. Continue with [composing patterns](../guides/composing-patterns.md) after the Composition preview when a Command must join a larger workflow or several workflows must run through an Invoker.
