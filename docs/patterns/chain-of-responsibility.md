---
title: Chain of Responsibility
description: Build an ordered pipeline whose steps can continue, stop, or select a conditional branch.
type: pattern
order: 1
exports:
  - ChainOfResponsibility
  - ChainOfResponsibilityStep
  - IChainOfResponsibilityStep
  - IConditionalChainOfResponsibility
  - useChain
---

# Chain of Responsibility

## Overview

Chain of Responsibility passes execution arguments through an ordered series of steps. Each step performs one part of the work and decides whether to call the next step. A step can therefore transform shared context, end the pipeline early, or route execution through a conditional subchain.

The package supports class-based steps, ordinary functions, existing chains, Commands, and conditional chain definitions. These forms can be mixed in the same pipeline, so a chain can stay small at first and gain named classes only where they make the workflow clearer.

## When to use

Use a Chain when the order of operations is part of the application behavior and a step needs control over continuation. Typical cases include request and response processing, validation followed by transformation, middleware-like workflows, and branches that depend on context produced by an earlier step.

A Chain is especially useful when separate modules build parts of a longer pipeline. Each part can remain independently executable and later be appended or nested without teaching its steps about the surrounding workflow.

## When not to use

Do not introduce a Chain for a fixed sequence of local functions when ordinary function composition already expresses the order. The continuation callback and step objects are useful only when the workflow needs explicit continuation, reuse, conditional routing, or later composition.

Do not use a Chain to schedule unrelated operations concurrently. Use an [Invoker](./invoker.md) when the problem is workload execution, concurrency, retries, timeouts, or result settlement.

## Quick start

### Link class-based steps directly

Extend `ChainOfResponsibilityStep` when a step benefits from a named class or constructor state. Call `super.execute(...)` to pass the current arguments to the next step.

```typescript
import { ChainOfResponsibilityStep } from '@webquarx/design-patterns';

class RecordStep extends ChainOfResponsibilityStep {
    constructor(private readonly event: string) {
        super();
    }

    async execute(events: string[]): Promise<string[]> {
        events.push(this.event);
        return await super.execute(events);
    }
}

const firstStep = new RecordStep('first');
const secondStep = new RecordStep('second');
const thirdStep = new RecordStep('third');

firstStep
    .setNext(secondStep)
    .setNext(thirdStep);

const events: string[] = [];
await firstStep.execute(events); // first, second, third
```

`setNext` returns the step that was just attached. The chained calls above therefore link `firstStep` to `secondStep`, then `secondStep` to `thirdStep`.

### Construct from an ordered array

When the steps are already ordered, pass them to `ChainOfResponsibility`. The constructor links them for you, and the wrapper itself behaves like a normal chain step.

```typescript
import { ChainOfResponsibility } from '@webquarx/design-patterns';

const chain = new ChainOfResponsibility([
    new RecordStep('first'),
    (next, events: string[]) => {
        events.push('second');
        return next(events);
    },
    new RecordStep('third'),
]);

const events: string[] = [];
await chain.execute(events); // first, second, third
```

`useChain` also accepts a single conditional definition. The predicate receives the same execution arguments as the selected branch.

```typescript
import { useChain } from '@webquarx/design-patterns';

const approvedStep = useChain({
    chain: (next, context: { approved: boolean }) => next(context),
    canExecute: (context: { approved: boolean }) => context.approved,
});

await approvedStep.execute({ approved: true });
```

The first argument received by a function step is the continuation for the next step. It is the function equivalent of calling `super.execute(...)` in a class-based step.

### Construct with `useChain`

Use `useChain` when functions are the natural way to describe the steps. It can create one reusable function step or a complete mixed chain.

```typescript
import { useChain } from '@webquarx/design-patterns';

const firstStep = useChain(
    (next, events: string[]) => {
        events.push('first');
        return next(events);
    },
);

const chain = useChain([
    firstStep,
    (next, events: string[]) => {
        events.push('second');
        return next(events);
    },
    new RecordStep('third'),
]);

const events: string[] = [];
await chain.execute(events); // first, second, third
```

## API

The primary public exports are:

| Export | Purpose |
|---|---|
| `ChainOfResponsibilityStep` | Base class for a step with `setNext`, `setLast`, and asynchronous `execute` behavior. |
| `ChainOfResponsibility` | Builds and links a chain from one supported step or an ordered array. |
| `useChain` | Creates a chain step from the same function, step, array, Command, or conditional forms. |
| `IChainOfResponsibilityStep` | Public TypeScript interface for an executable step that can link to another step. |
| `IConditionalChainOfResponsibility` | Public TypeScript shape containing `chain`, `canExecute`, and optional `elseChain` fields. |

A class step overrides `execute` and delegates when the pipeline should continue:

```typescript
import { ChainOfResponsibilityStep } from '@webquarx/design-patterns';

class ParseStep extends ChainOfResponsibilityStep {
    async execute(input: string): Promise<string> {
        const parsed = input.trim();
        return await super.execute(parsed);
    }
}
```

A function step has the corresponding shape `(next, ...args)`. Call `next(...args)` with the arguments that the following step should receive. Returning without calling `next` stops that route.

A conditional definition accepts a `chain` containing a step, another chain, a step function, or an array of those forms. Its `canExecute` field accepts either a boolean or a synchronous or asynchronous predicate. `elseChain` accepts the same chain forms and is optional.

## Behavior

Steps run in their declared order as long as each one calls its continuation. Execution arguments are forwarded unchanged unless a step deliberately passes different values. When the last step delegates, the default result is `undefined` for no arguments, the argument itself for one argument, or an array for several arguments.

`ChainOfResponsibility` links its input automatically and extends `ChainOfResponsibilityStep`, so an entire chain can be inserted wherever another step is accepted.

### Conditional subchains continue the outer chain

A false condition skips its `chain`; it does not stop the containing pipeline. When `elseChain` is present, that branch runs instead. Either route then continues to the next outer step.

The condition below is evaluated only after the first step changes the context. Because `canExecute` is a function, it reads the current value and selects the fallback branch.

```typescript
import { useChain } from '@webquarx/design-patterns';

type Context = {
    approved: boolean;
    events: string[];
};

const pipeline = useChain([
    (next, context: Context) => {
        context.approved = false;
        context.events.push('checked');
        return next(context);
    },
    {
        chain: (next, context: Context) => {
            context.events.push('approved');
            return next(context);
        },
        elseChain: (next, context: Context) => {
            context.events.push('rejected');
            return next(context);
        },
        canExecute: (context: Context) => context.approved,
    },
    (next, context: Context) => {
        context.events.push('finished');
        return next(context);
    },
]);

const context = { approved: true, events: [] as string[] };
await pipeline.execute(context);

console.log(context.events); // checked, rejected, finished
```

Without an `elseChain`, a false conditional subchain is simply skipped and the following outer step still runs.

### Asynchronous conditions are awaited

The whole route waits for an asynchronous predicate before choosing a branch. The selected branch starts only after the predicate settles.

```typescript
import { useChain } from '@webquarx/design-patterns';

const chain = useChain({
    chain: (next, value: string) => next(value.toUpperCase()),
    canExecute: async () => {
        await new Promise((resolve) => setTimeout(resolve, 50));
        return true;
    },
});

const result = await chain.execute('ready'); // READY
```

## Composition

Chains can be appended, nested, used through the Command interface, or built with guarded Commands as individual steps. These operations have different continuation behavior, so their complete examples live in [composing patterns](../guides/composing-patterns.md).

Use `setLast` when you mean to append after every existing step. Calling `setNext` on the head of an existing chain changes that object's immediate link instead.

## Advanced usage

Multiple conditional subchains can describe complementary routes without an `elseChain`. Each predicate receives the same live execution context when its step is reached.

```typescript
import { useChain } from '@webquarx/design-patterns';

type Context = { authenticated: boolean; events: string[] };

const chain = useChain([
    {
        chain: (next, context: Context) => {
            context.events.push('member');
            return next(context);
        },
        canExecute: (context: Context) => context.authenticated,
    },
    {
        chain: (next, context: Context) => {
            context.events.push('guest');
            return next(context);
        },
        canExecute: (context: Context) => !context.authenticated,
    },
]);

await chain.execute({ authenticated: true, events: [] });
```

Conditional definitions can also be nested or can contain arrays. Keep deeper routing readable by extracting a named subchain when several levels begin to obscure the order.

## Common mistakes

### Precomputing a condition from mutable context

Do not pass a boolean computed before the chain runs when an earlier step can change the context. The boolean is captured immediately and is already stale when the conditional step is reached.

```typescript
const context = { canExecute: true };

const chain = useChain([
    (next, current) => {
        current.canExecute = false;
        return next(current);
    },
    {
        chain: (next, current) => next(current),
        canExecute: context.canExecute, // Captured as true before execution.
    },
]);
```

Pass a predicate instead so the step reads the current execution argument:

```typescript
const chain = useChain([
    (next, context: { canExecute: boolean }) => {
        context.canExecute = false;
        return next(context);
    },
    {
        chain: (next, context: { canExecute: boolean }) => next(context),
        canExecute: (context: { canExecute: boolean }) => context.canExecute,
    },
]);
```

### Forgetting to continue

A function step that does not call `next`, or a class step that does not call `super.execute`, ends that route. This is valid when the step intentionally handles the result, but it is a mistake when later steps are expected to run.

### Replacing an existing link

Calling `setNext` on a step that already has a next step replaces the immediate route. Use `setLast` to append a chain, or pass the existing chains to a new parent chain. See [composing patterns](../guides/composing-patterns.md#append-a-chain-at-the-actual-last-step) for the full example.

## Related documentation

Use [choosing a pattern](../guides/choosing-a-pattern.md) to compare a Chain with Command and Invoker. Read [composing patterns](../guides/composing-patterns.md) for nesting, appending, and Command interoperability.

Continue with [Command](./command.md) when an individual operation needs object identity, properties, or its own guard.
