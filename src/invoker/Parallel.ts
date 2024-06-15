import {
    IInvokerStrategy, ITask, TTaskLimits, TTaskStatus,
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
        const runNext = task ? this.strategy(task).continue : true;
        while (
            runNext
            && this.iterator.next()
        ) {
            this.executeTask();
        }

        if (!runNext && task) {
            const canceledTasks = this.results.cancelNextTasks(task);
            TaskStatus.cancelTasks(canceledTasks);

            if (task.result?.error) {
                this.promise.reject(this.results.error);
            } else {
                this.promise.resolve(this.results.successful);
            }
            return;
        }

        if (this.iterator.done) {
            if (this.results.error) {
                this.promise.reject(this.results.aggregateError);
            } else {
                this.promise.resolve(this.results.successful);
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
