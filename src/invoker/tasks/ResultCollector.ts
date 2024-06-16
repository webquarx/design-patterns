import {
    ITask, ITaskResult, TInvokerStrategyReturn, TTaskStatus,
} from '../TInvoker';
import OperationCanceledError from '../error/OperationCanceledError';
import collectAll from './result/collectAll';
import findSuccessful from './result/findSuccessful';
import aggregateSuccessful from './result/aggregateSuccessful';
import findError from './result/findError';
import aggregateError from './result/aggregateError';

export default class ResultCollector {
    constructor(private readonly tasks: ReadonlyArray<ITask>) {
    }

    // eslint-disable-next-line class-methods-use-this
    set(task: ITask, result: ITaskResult): void {
        const item = task;
        item.result = result;
    }

    cancelTasks(): ITask[] {
        const res = this.tasks.filter((task) => task.status !== TTaskStatus.fulfilled
            && task.status !== TTaskStatus.rejected);
        res.forEach((task) => this.set(task, {
            error: new OperationCanceledError({
                description: `The task with the key '${task.key}' was canceled`,
                task,
            }),
        }));
        return res;
    }

    collect(strategy?: TInvokerStrategyReturn): any[] | unknown {
        switch (strategy) {
            case TInvokerStrategyReturn.success:
                return findSuccessful(this.tasks);

            case TInvokerStrategyReturn.aggregateSuccess:
                return aggregateSuccessful(this.tasks);

            case TInvokerStrategyReturn.error:
                return findError(this.tasks);

            case TInvokerStrategyReturn.aggregateError:
                return aggregateError(this.tasks);

            case TInvokerStrategyReturn.all:
                return collectAll(this.tasks);

            default:
                return aggregateSuccessful(this.tasks);
        }
    }
}
