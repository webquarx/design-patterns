import {
    IInvokerStrategy, ITask, TInvokerStrategyReturn, TTaskLimits, TTaskStatus,
} from './TInvoker';
import ResultCollector from './tasks/ResultCollector';
import ParallelIterator from './tasks/ParallelIterator';
import PromiseResolvers from './PromiseResolvers';
import TaskStatus from './tasks/TaskStatus';
import ExecutorFactory from './executor/ExecutorFactory';
import InvokerStrategies from './strategy/InvokerStrategies';

export default class Parallel {
    private readonly promise = new PromiseResolvers<any[]>();

    private readonly iterator: ParallelIterator;

    private readonly results: ResultCollector;

    private args: any[] = [];

    constructor(
        tasks: ReadonlyArray<ITask>,
        private readonly limits?: TTaskLimits,
        private readonly strategy: IInvokerStrategy = InvokerStrategies.all,
    ) {
        this.results = new ResultCollector(tasks);
        this.iterator = new ParallelIterator(tasks, this.limits?.concurrent);
    }

    execute(...args: any[]): Promise<any[]> {
        this.args = args;

        return this.promise.create(
            () => this.runNextTask(),
        );
    }

    private runNextTask(task?: ITask): void {
        const strategyRes = task ? this.strategy(task) : undefined;
        const runNext = strategyRes ? strategyRes.continue : true;

        while (
            runNext
            && this.iterator.next()
        ) {
            this.executeTask();
        }

        if (!runNext && task) {
            const canceledTasks = this.results.cancelNextTasks(task);
            TaskStatus.cancelTasks(canceledTasks);
        }

        if (!runNext || this.iterator.done) {
            this.settle(strategyRes?.return);
        }
    }

    private async executeTask(): Promise<void> {
        const task = this.iterator.current;
        TaskStatus.setPending(task);

        const executor = new ExecutorFactory(task, this.limits).create();
        const res = await executor.execute(...this.args);

        this.iterator.complete();

        if (task.status !== TTaskStatus.rejected) {
            this.results.set(task, res);
            TaskStatus.setFromResult(task, res);
        }
        this.runNextTask(task);
    }

    private settle(returnRes?: TInvokerStrategyReturn) {
        const result = this.results.collect(returnRes);

        if (returnRes === TInvokerStrategyReturn.error
            || returnRes === TInvokerStrategyReturn.aggregateError
        ) {
            this.promise.reject(result);
        } else {
            this.promise.resolve(result as any[]);
        }
    }
}
