import { ITask } from '../../TInvoker';

export default function findError(tasks: ReadonlyArray<ITask>): unknown {
    return tasks
        .find((item) => item.result?.error)?.result?.error;
}
