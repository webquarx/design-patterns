---
title: Composing patterns
description: Combine chains, commands, and invokers without losing their separate responsibilities.
type: guide
order: 3
---

# Composing patterns

## Goal

Build larger workflows from independently defined parts while keeping each execution concern visible. Nested chains become one ordered execution sequence, commands can serve as guarded chain steps, and a chain can be passed through the Command interface for later scheduling.

Composition is useful when the parts already have separate reasons to exist. It should not be the starting point for a workflow that one function or one pattern can express clearly.

## Prerequisites

Read the individual behavior of [Chain of Responsibility](../patterns/chain-of-responsibility.md), [Command](../patterns/command.md), and [Invoker](../patterns/invoker.md) before combining them. The examples below import only public names from the package root.

## Workflow

### Append a chain at the actual last step

Calling `setNext` changes the immediate next step of the object that receives the call. If that object already starts a chain, replacing that link can make its remaining steps unreachable. Use `setLast` when the intent is to append another chain after every existing step.

```typescript
import {
    ChainOfResponsibility,
    ChainOfResponsibilityStep,
} from '@webquarx/design-patterns';

class NamedStep extends ChainOfResponsibilityStep {
    constructor(private readonly name: string) {
        super();
    }

    async execute(order: string[]): Promise<string[]> {
        order.push(this.name);
        return await super.execute(order);
    }
}

const first = new ChainOfResponsibility([
    new NamedStep('one'),
    new NamedStep('two'),
]);
const second = new ChainOfResponsibility([
    new NamedStep('three'),
    new NamedStep('four'),
]);

first.setLast(second);

const order: string[] = [];
await first.execute(order); // one, two, three, four
```

Here `setLast` walks through `first` and makes its former last step lead to `second`. Neither of the original steps is replaced.

### Use a Command as a chain step

Pass a Command to `useChain` when it belongs between ordered pipeline steps. The chain adapter forwards the execution arguments to the command's `canExecute` and `execute` methods, awaits an asynchronous guard, and then continues the chain. A false guard skips the command body without interrupting later steps.

### Use a Chain through the Command interface

`useCommand` accepts the first step of a chain and exposes its `execute` method through the Command interface. Execution arguments are forwarded to the chain unchanged.

```typescript
import { useChain, useCommand } from '@webquarx/design-patterns';

const requestPipeline = useChain(
    (next, context: { url: string }) => {
        console.log(context.url);
        return next(context);
    },
);

const requestCommand = useCommand(requestPipeline);
await requestCommand.execute({ url: '/users' });
```

This boundary is useful when each chain retrieves and adapts a different response, while callers should deal only with executable operations. An [Invoker](../patterns/invoker.md) can then run several such pipeline commands without taking ownership of the retrieval or post-processing inside them.

A plain chain does not gain a new command guard from `useCommand`. If routing belongs inside the pipeline, create a conditional chain before passing it through the Command interface:

```typescript
import { useChain, useCommand } from '@webquarx/design-patterns';

type Context = { enabled: boolean; events: string[] };

const enabledPipeline = useChain(
    (next, context: Context) => {
        context.events.push('enabled');
        return next(context);
    },
);

const command = useCommand(useChain({
    chain: enabledPipeline,
    elseChain: (next, context: Context) => {
        context.events.push('disabled');
        return next(context);
    },
    canExecute: (context: Context) => context.enabled,
}));

await command.execute({ enabled: true, events: [] });
```

The `canExecute` function above belongs to the conditional chain. It selects the true chain or `elseChain` when that step executes; it is not an outer guard added by the Command adapter.

## Examples

### Nest class-based chain fragments

Pass separately constructed chains to a parent `ChainOfResponsibility` when composition itself defines the order. The factory links the nested fragments into one execution sequence.

```typescript
import { ChainOfResponsibility } from '@webquarx/design-patterns';

const firstFragment = new ChainOfResponsibility([
    new NamedStep('one'),
    new NamedStep('two'),
]);
const secondFragment = new ChainOfResponsibility([
    new NamedStep('three'),
    new NamedStep('four'),
]);

const pipeline = new ChainOfResponsibility([
    firstFragment,
    secondFragment,
]);

const order: string[] = [];
await pipeline.execute(order); // one, two, three, four
```

This lets different modules construct fragments without knowing which fragment will precede or follow them.

### Nest chains created with `useChain`

The function form follows the same rule and may mix function steps with class-based steps.

```typescript
import { useChain } from '@webquarx/design-patterns';

const pipeline = useChain([
    useChain([
        new NamedStep('one'),
        (next, order: string[]) => {
            order.push('two');
            return next(order);
        },
    ]),
    useChain([
        (next, order: string[]) => {
            order.push('three');
            return next(order);
        },
        new NamedStep('four'),
    ]),
]);

const order: string[] = [];
await pipeline.execute(order); // one, two, three, four
```

### Run guarded commands inside a chain

The first command is skipped because its asynchronous guard resolves to `false`. The second command carries an increment value as a property, runs with the same context, and leaves the final sum at two.

```typescript
import { useChain, useCommand } from '@webquarx/design-patterns';

type Counter = { sum: number };
type IncrementProps = { amount: number };

const decrement = useCommand({
    execute: async (context: Counter) => {
        context.sum -= 1;
    },
    canExecute: async () => false,
});

const increment = useCommand<IncrementProps>(
    async function (this: IncrementProps, context: Counter) {
        context.sum += this.amount;
    },
    { amount: 1 },
);

const pipeline = useChain([decrement, increment]);
const counter = { sum: 1 };

await pipeline.execute(counter);
console.log(counter.sum); // 2
```

## Common mistakes

Do not call `setNext` on the head of an existing chain when you mean “append.” It replaces that object's immediate link and may discard the route through its current steps. Use `setLast`, or construct a parent chain from nested fragments.

Do not manually call `command.execute()` and expect its guard to run. The adapter created when a Command becomes a chain step checks and awaits `canExecute`; direct Command execution does not.

Do not assume `useCommand(chain)` adds a separate command guard. Put a conditional branch inside the chain when the pipeline owns the decision, or define a genuinely guarded Command around the operation when the operation itself owns it.

Do not add an Invoker merely to connect two steps. Use it when several commands need workload policy such as concurrency, retries, timeouts, task state, or result collection. Those controls are described in [Invoker tasks](../reference/invoker-tasks.md), [execution strategies](../reference/execution-strategies.md), and [operation errors](../reference/operation-errors.md).

## Next steps

Return to the pattern that owns the outer workflow: [Chain of Responsibility](../patterns/chain-of-responsibility.md), [Command](../patterns/command.md), or [Invoker](../patterns/invoker.md).

For a shorter problem-first comparison, read [choosing a pattern](./choosing-a-pattern.md). For operational details after a composed command reaches an Invoker, continue with [Invoker tasks](../reference/invoker-tasks.md) and [execution strategies](../reference/execution-strategies.md).
