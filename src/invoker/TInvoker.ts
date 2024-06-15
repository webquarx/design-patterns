import ICommand from '../command/ICommand';

export interface IRetriesFunc {
    (command: ICommand, attempt: number, error: unknown, ...args: any[]): Promise<boolean>;
}

export type TRetries = number | IRetriesFunc;

export enum TTaskStatus {
    idle = 'idle',
    pending = 'pending',
    fulfilled = 'fulfilled',
    rejected = 'rejected',
}

export interface ITaskResult {
    error?: unknown,
    value?: any,
}

export interface ITask {
    command: ICommand,
    key?: number | string,
    retries?: TRetries,
    timeout?: number,
    status?: TTaskStatus,
    result?: ITaskResult,
}

export type TTask = ICommand | ITask;

export interface ICreateCommandFunc {
    (item: any): TTask;
}

export type TTaskLimits = {
    concurrent?: number,
    retries?: TRetries,
    timeout?: number,
};

export enum TInvokerStrategyReturn {
    all = 'all',
    error = 'error',
    aggregateError = 'aggregateError',
    success = 'success',
    aggregateSuccess = 'aggregateSuccess',
}

export interface IInvokerStrategyResult {
    continue: boolean,
    return: TInvokerStrategyReturn,
}

export interface IInvokerStrategy {
    (settledTask: ITask, ...args: any[]): IInvokerStrategyResult,
}
