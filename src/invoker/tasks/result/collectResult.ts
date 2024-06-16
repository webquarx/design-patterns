import { ITask, TInvokerStrategyReturn } from '../../TInvoker';
import findSuccessful from './findSuccessful';
import aggregateSuccessful from './aggregateSuccessful';
import findError from './findError';
import aggregateError from './aggregateError';
import collectAll from './collectAll';

export default function collectResult(
    tasks: ReadonlyArray<ITask>,
    strategy?: TInvokerStrategyReturn,
): any[] | unknown {
    switch (strategy) {
        case TInvokerStrategyReturn.success:
            return findSuccessful(tasks);

        case TInvokerStrategyReturn.aggregateSuccess:
            return aggregateSuccessful(tasks);

        case TInvokerStrategyReturn.error:
            return findError(tasks);

        case TInvokerStrategyReturn.aggregateError:
            return aggregateError(tasks);

        case TInvokerStrategyReturn.all:
            return collectAll(tasks);

        default:
            return aggregateSuccessful(tasks);
    }
}
