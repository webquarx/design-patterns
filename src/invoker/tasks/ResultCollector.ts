import { ITask, ITaskResult, TInvokerStrategyReturn } from '../TInvoker';
import OperationCanceledError from '../error/OperationCanceledError';

export default class ResultCollector {
    private firstFailedTask?: ITask;

    constructor(private readonly tasks: ReadonlyArray<ITask>) {
    }

    hasError(): boolean {
        return !!this.firstFailedTask;
    }

    set(task: ITask, result: ITaskResult): void {
        const item = task;
        item.result = result;

        if (result.error && !this.hasError()) {
            this.firstFailedTask = item;
        }
    }

    get all(): any[] {
        return this.tasks
            .map((item) => item.result);
    }

    get successful(): any {
        return this.tasks
            .find((item) => item.result?.value)?.result?.value;
    }

    get aggregateSuccessful(): any[] {
        return this.tasks
            .map((item) => item.result?.value)
            .filter((result) => typeof result !== 'undefined');
    }

    get error(): unknown {
        return this.firstFailedTask?.result?.error;
    }

    get aggregateError(): unknown {
        const errors = this.tasks
            .map((item) => item.result?.error)
            .filter((result) => typeof result !== 'undefined');
        return new AggregateError(errors, 'No Task in Invoker was resolved');
    }

    cancelNextTasks(currentTask: ITask): ITask[] {
        const index = this.tasks.indexOf(currentTask);
        const res = this.tasks.slice(index + 1);
        res.forEach((task) => this.set(task, {
            error: new OperationCanceledError({
                description: `The task with the key '${task.key}' was canceled`,
                task,
            }),
        }));
        return res;
    }

    collect(strategy?: TInvokerStrategyReturn): any[] | unknown {
        if (!strategy) {
            return this.aggregateSuccessful;
        }
        if (strategy === TInvokerStrategyReturn.success) {
            return this.successful;
        }
        if (strategy === TInvokerStrategyReturn.aggregateSuccess) {
            return this.aggregateSuccessful;
        }
        if (strategy === TInvokerStrategyReturn.error) {
            return this.error;
        }
        if (strategy === TInvokerStrategyReturn.all) {
            return this.all;
        }
        return this.aggregateError;
    }
}
