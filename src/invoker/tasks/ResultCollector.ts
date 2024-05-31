import { ITask, ITaskResult } from '../TInvoker';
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

    get successful(): any[] {
        return this.tasks.map((item) => item.result?.value);
    }

    get error(): unknown {
        return this.firstFailedTask?.result?.error;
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
}
