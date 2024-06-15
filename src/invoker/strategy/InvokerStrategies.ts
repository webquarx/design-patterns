import { IInvokerStrategy, TInvokerStrategyReturn } from '../TInvoker';

const all: IInvokerStrategy = (task) => ({
    continue: !task.result?.error,
    return: task.result?.error
        ? TInvokerStrategyReturn.error
        : TInvokerStrategyReturn.aggregateSuccess,
});

const any: IInvokerStrategy = (task) => ({
    continue: !!task.result?.error,
    return: task.result?.error
        ? TInvokerStrategyReturn.aggregateError
        : TInvokerStrategyReturn.success,
});

const allSettled: IInvokerStrategy = () => ({
    continue: true,
    return: TInvokerStrategyReturn.all,
});

const race: IInvokerStrategy = (task) => ({
    continue: false,
    return: task.result?.error
        ? TInvokerStrategyReturn.error
        : TInvokerStrategyReturn.success,
});

export default {
    all, allSettled, any, race,
};

export {
    all, allSettled, any, race,
};
