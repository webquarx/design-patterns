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

            if (strategyRes?.return === TInvokerStrategyReturn.error
                || strategyRes?.return === TInvokerStrategyReturn.aggregateError
            ) {
                this.promise.reject(this.results.collect(strategyRes?.return));
            } else {
                this.promise.resolve(this.results.collect(strategyRes?.return) as any[]);
            }
            return;
        }

        if (this.iterator.done) {
            if (strategyRes?.return === TInvokerStrategyReturn.error
                || strategyRes?.return === TInvokerStrategyReturn.aggregateError
            ) {
                this.promise.reject(this.results.collect(strategyRes?.return));
            } else {
                this.promise.resolve(this.results.collect(strategyRes?.return) as any[]);
            }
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
}
