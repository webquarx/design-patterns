# Design Patterns

[![npm version](https://badgen.net/npm/v/@webquarx/design-patterns)](https://www.npmjs.com/package/@webquarx/design-patterns)
[![GitHub Workflow Status](https://github.com/webquarx/design-patterns/workflows/CI/badge.svg?branch=main)](https://github.com/webquarx/design-patterns/actions?query=workflow:CI)
[![Coverage Status](https://coveralls.io/repos/github/webquarx/design-patterns/badge.svg?branch=main)](https://coveralls.io/github/webquarx/design-patterns?branch=main)
[![Code Style](https://badgen.net/static/code%20style/airbnb?icon=airbnb)](https://github.com/airbnb/javascript)
[![bundle min size](https://badgen.net/bundlephobia/min/@webquarx/design-patterns)](https://bundlephobia.com/package/@webquarx/design-patterns)
[![bundle minzip size](https://badgen.net/bundlephobia/minzip/@webquarx/design-patterns)](https://bundlephobia.com/package/@webquarx/design-patterns)
[![bundle dependency count](https://badgen.net/bundlephobia/dependency-count/@webquarx/design-patterns)](https://bundlephobia.com/package/@webquarx/design-patterns)
[![bundle tree-shaking support](https://badgen.net/bundlephobia/tree-shaking/@webquarx/design-patterns)](https://bundlephobia.com/package/@webquarx/design-patterns)

## Description

`@webquarx/design-patterns` is a lightweight library for using design patterns in JavaScript and TypeScript projects. It provides composable implementations of Chain of Responsibility, Command, and Invoker for applications that need explicit control over pipelines, executable operations, and asynchronous workloads.

Each pattern can be used on its own. They can also be combined when one workflow has separate concerns, such as commands that own individual operations and an Invoker that controls how those operations run.

## Installation

```bash
npm install @webquarx/design-patterns
```

## Quick start

Use Commands to define independent operations, then pass them to an Invoker when the workload needs an execution policy. This example loads three dashboard sections asynchronously while keeping no more than two operations active at once.

```typescript
import { Invoker, useCommand } from '@webquarx/design-patterns';

const sections = [
    { name: 'profile', delay: 30 },
    { name: 'activity', delay: 10 },
    { name: 'settings', delay: 20 },
];

const commands = sections.map(({ name, delay }) =>
    useCommand(async () => {
        await new Promise((resolve) => setTimeout(resolve, delay));
        return `${name}: ready`;
    }));

const results = await new Invoker(commands)
    .limit({ concurrent: 2 })
    .parallel();

console.log(results);
// ['profile: ready', 'activity: ready', 'settings: ready']
```

The operations may finish in a different order, but the default strategy returns their values in command order. The concurrency limit opens a new slot whenever one of the two active commands finishes.

For an ordered pipeline, `useChain` can select a branch from the current execution context. Keep `canExecute` as a function when the value may change before the conditional step runs.

```typescript
import { useChain } from '@webquarx/design-patterns';

type Checkout = { total: number; delivery?: 'free' | 'pickup' };

const chooseDelivery = useChain({
    chain: (next, checkout: Checkout) => {
        checkout.delivery = 'free';
        return next(checkout);
    },
    elseChain: (next, checkout: Checkout) => {
        checkout.delivery = 'pickup';
        return next(checkout);
    },
    canExecute: (checkout: Checkout) => checkout.total >= 50,
});

const checkout: Checkout = { total: 75 };
await chooseDelivery.execute(checkout);

console.log(checkout.delivery); // free
```

## Choosing a pattern

Choose the abstraction from the execution control the application needs.

| Pattern | Use it when |
|---|---|
| Chain of Responsibility | Steps must run in order, share or transform context, and control continuation or conditional routing. |
| Command | An operation needs an object identity, stored properties, an execution guard, deferred execution, or reuse in another workflow. |
| Invoker | A command workload needs sequential or parallel execution, concurrency limits, retries, timeouts, task inspection, or a result strategy. |

Start with one pattern. Compose them only when the workflow contains more than one of these responsibilities.

## Documentation

### Guides

- [Getting started](https://github.com/webquarx/design-patterns/blob/main/docs/guides/getting-started.md): install the package and run your first workflow.
- [Choosing a pattern](https://github.com/webquarx/design-patterns/blob/main/docs/guides/choosing-a-pattern.md): choose Chain, Command, or Invoker from the execution control your application needs.
- [Composing patterns](https://github.com/webquarx/design-patterns/blob/main/docs/guides/composing-patterns.md): combine patterns when a workflow needs more than one responsibility.

### Patterns

<a name="chain-of-responsibility"></a>
<a name="constructing-a-chain"></a>
<a name="using-a-function-instead-of-a-step"></a>
<a name="constructing-with-usechain-function"></a>
<a name="merging-chains"></a>
<a name="merging-with-nesting"></a>
<a name="chain-with-a-condition"></a>
<a name="using-the-command-as-a-chain-of-responsibility-step"></a>

**[Chain of Responsibility](https://github.com/webquarx/design-patterns/blob/main/docs/patterns/chain-of-responsibility.md)**

Build ordered pipelines with `useChain`, select branches with `canExecute` and `elseChain`, and compose steps with Commands.

<a name="command"></a>
<a name="constructing-a-command"></a>
<a name="command-with-a-condition"></a>
<a name="constructing-with-usecommand-function"></a>
<a name="merging-object-properties-with-usecommand"></a>
<a name="using-the-chain-of-responsibility-as-a-command"></a>

**[Command](https://github.com/webquarx/design-patterns/blob/main/docs/patterns/command.md)**

Define reusable operations with `Command` or `useCommand`, store their properties, and use execution guards in Chain or Invoker workflows.

<a name="invoker"></a>
<a name="constructing-an-invoker"></a>
<a name="setting-execution-limits"></a>
<a name="concurrent"></a>
<a name="retries"></a>
<a name="timeout"></a>
<a name="parallel"></a>

**[Invoker](https://github.com/webquarx/design-patterns/blob/main/docs/patterns/invoker.md)**

Run Commands sequentially or in parallel, limit concurrency, configure retries, and apply a timeout to each attempt.

### References

<a name="invoker-tasks"></a>
<a name="task-statuses"></a>
<a name="task-limits"></a>
<a name="task-result"></a>
<a name="task-key"></a>
<a name="usetask-function"></a>
<a name="retrieving-all-tasks"></a>

**[Invoker tasks](https://github.com/webquarx/design-patterns/blob/main/docs/reference/invoker-tasks.md)**

Create task records with `useTask`, inspect statuses and results, and choose task keys or use generated UUID-shaped keys for local task identity.

<a name="execution-strategies"></a>
<a name="all-strategy"></a>
<a name="allsettled-strategy"></a>
<a name="any-strategy"></a>
<a name="race-strategy"></a>
<a name="custom-strategy"></a>

**[Execution strategies](https://github.com/webquarx/design-patterns/blob/main/docs/reference/execution-strategies.md)**

Choose how the workload settles: `all` collects values and rejects on failure, `allSettled` retains both values and errors, `any` returns the first success, and `race` follows the first completion.

<a name="errors"></a>
<a name="operation-timeout"></a>
<a name="operation-canceled"></a>

**[Operation errors](https://github.com/webquarx/design-patterns/blob/main/docs/reference/operation-errors.md)**

Diagnose `Operation Timeout` and `Operation Canceled` using their error codes and task details.

## License

Licensed under the [Apache License 2.0](LICENSE).
