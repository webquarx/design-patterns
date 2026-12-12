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

Chain of Responsibility is an ordered pipeline in which each step does part of the work and decides whether the next step should run.

```typescript
import { useChain } from '@webquarx/design-patterns';

const transform = useChain([
    (next, value: number) => next(value + 2),
    (next, value: number) => next(value * 3),
]);
const result = await transform.execute(4);
console.log(result); // 18
```

The result makes both the declared order and continuation visible: each step transforms the value, passes it on, and leaves the final value for the caller.

## When to use

Use a Chain when the order of operations is part of the application behavior and a step needs control over continuation. Typical cases include request and response processing, validation followed by transformation, middleware-like workflows, and branches that depend on context produced by an earlier step.

A Chain is especially useful when separate modules build parts of a longer pipeline. Each part can remain independently executable and later be appended or nested without teaching its steps about the surrounding workflow.

## When not to use

Do not introduce a Chain for a fixed sequence of local functions when ordinary function composition already expresses the order. The continuation callback and step objects are useful only when the workflow needs explicit continuation, reuse, conditional routing, or later composition.

Do not use a Chain to schedule unrelated operations concurrently. Use an [Invoker](./invoker.md) when the problem is workload execution, concurrency, retries, timeouts, or result settlement.

## Quick start

### Name a class-based step

Use a class when a step benefits from a descriptive name, constructor state, or reuse in several pipelines. Override the asynchronous `execute` method, perform this step's work, and call `super.execute(...)` to continue.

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
```

### Link named steps manually

The ordinary class-based form creates each step and connects it explicitly:

```typescript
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

### Let an ordered array link the steps

When the order is already present in an array, `ChainOfResponsibility` removes the need to name every instance or repeat `setNext` calls. The constructor links every entry in array order, including a function step mixed between class instances.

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

The automatic form preserves the same result while leaving the code focused on the steps and their order.

### Construct with `useChain`

Use `useChain` when functions are the natural starting point. It can turn one function into a reusable step or build a complete chain from reused steps, inline functions, and class instances.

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
    new RecordStep('second'),
    (next, events: string[]) => {
        events.push('third');
        return next(events);
    },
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
| `IConditionalChainOfResponsibility` | Type for `chain` and optional `elseChain` step forms selected by a boolean, synchronous predicate, or asynchronous predicate. |

## Behavior

### Continue, stop, and forward a result

Steps run in their declared order only while each one continues. A class step continues with `super.execute(...args)`; a function step receives the equivalent `next(...args)` callback as its first argument. Either form can forward the original arguments, replace them with transformed values, or return without continuing to end that route intentionally.

Every step returns the result produced farther down the route. When the final step delegates, the default result is `undefined` for no arguments, the argument itself for one argument, or an array for several arguments. A final step that returns its own value replaces that default result for the whole chain.

### Choose a step form

`ChainOfResponsibility` and `useChain` accept a class or interface step, a function step, an existing chain, a Command, a conditional definition, or an ordered array of those forms. Array construction links the entries automatically. `useChain` can therefore create either one reusable function step or a complete mixed chain.

`ChainOfResponsibility` extends `ChainOfResponsibilityStep`. An entire chain can be nested wherever another step is accepted, and automatic linking appends after the nested chain's last step so its existing route remains reachable.

### Route from live execution context

A conditional definition can contain any supported step form in `chain` and optional `elseChain` fields. Its `canExecute` value may be a boolean or a predicate that receives the current execution arguments. `useChain` accepts that definition directly to create a single conditional step.

A false condition skips `chain`; it does not stop the containing pipeline. When `elseChain` is present, that branch runs instead. Either route then continues to the next outer step.

Here the named conditional step is reached only after the first step changes the context. Its predicate reads that live value, selects `elseChain`, and still allows the final outer step to run.

```typescript
import { useChain } from '@webquarx/design-patterns';

type Context = {
    approved: boolean;
    events: string[];
};

const approvalRoute = useChain({
    chain: (next, context: Context) => {
        context.events.push('approved');
        return next(context);
    },
    elseChain: (next, context: Context) => {
        context.events.push('rejected');
        return next(context);
    },
    canExecute: (context: Context) => context.approved,
});

const pipeline = useChain([
    (next, context: Context) => {
        context.approved = false;
        context.events.push('checked');
        return next(context);
    },
    approvalRoute,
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

A Chain can keep ownership of operation order while another pattern supplies an executable boundary or workload policy:

- **Chain + Chain:** Assemble separately built Chain fragments into one ordered workflow without making either fragment know its neighbors.
- **Chain + Command:** Put a guarded Command inside a Chain so the adapter forwards the current arguments, awaits its guard, and continues after a skipped or completed Command.
- **Chain + Command + Invoker:** Expose complete Chains through `useCommand`, then let an Invoker run those workflows with concurrency, retries, timeouts, or result collection.

```typescript
import { useChain } from '@webquarx/design-patterns';

const normalize = useChain(
    (next, value: string) => next(value.trim()),
);
const identify = useChain(
    (next, value: string) => next(`ID:${value}`),
);
const workflow = useChain([normalize, identify]);
const result = await workflow.execute(' 42 ');
console.log(result); // ID:42
```

[Continue with composing patterns](../guides/composing-patterns.md) for chain nesting and appending, Command adaptation, conditional ownership, and the boundary where Invoker execution policy begins.

## Advanced usage

### Use complementary conditions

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

const context = { authenticated: true, events: [] as string[] };
await chain.execute(context);
console.log(context.events); // ['member']
```

### Nest deeper routes

Conditional definitions can contain another conditional definition, an existing chain, or an array of mixed steps. That makes deeper routing possible, but several inline levels quickly hide execution order. Extract a named subchain when the reader would otherwise need to trace nested definitions to discover which step runs next.

### Append after the current route

Use `setLast` when an existing chain should keep all its steps and then continue into another chain. It walks to the actual final step before attaching the new fragment.

```typescript
import { useChain } from '@webquarx/design-patterns';

const first = useChain((next, order: string[]) => {
    order.push('first');
    return next(order);
});
const second = useChain((next, order: string[]) => {
    order.push('second');
    return next(order);
});

first.setLast(second);
const order: string[] = [];
await first.execute(order);
console.log(order); // ['first', 'second']
```

## Common mistakes

### Precomputing a condition from mutable context

Do not pass a boolean computed before the chain runs when an earlier step can change the context. The boolean is captured immediately and is already stale when the conditional step is reached.

```typescript
import { useChain } from '@webquarx/design-patterns';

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
import { useChain } from '@webquarx/design-patterns';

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
