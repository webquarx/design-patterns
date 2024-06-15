import Invoker from '../../Invoker';
import { useCommand } from '../../../command/useCommand';
import InvokerStrategies from '../../strategy/InvokerStrategies';
import { TTaskStatus } from '../../TInvoker';

describe('Invoker.execute', () => {
    it('any strategy successes if first item has no error', async () => {
        const invoker = new Invoker([10, 20, 30], (item) => ({
            command: useCommand(
                async () => await new Promise((resolve, reject) => {
                    if (item === 20) {
                        setTimeout(() => {
                            reject(new Error(`reject with error - ${item}`));
                        }, item);
                        return;
                    }
                    setTimeout(resolve, item, item);
                }),
            ),
        }));

        invoker.strategy(InvokerStrategies.any);
        const res = await invoker.parallel();
        expect(res).toEqual([10]);

        await new Promise((resolve) => {
            setTimeout(resolve, 50);
        });

        expect(invoker.tasks[0].status).toEqual(TTaskStatus.fulfilled);
        expect(invoker.tasks[1].status).toEqual(TTaskStatus.rejected);
        expect(invoker.tasks[2].status).toEqual(TTaskStatus.rejected);
    });

    it('any strategy successes if there is first successful task', async () => {
        const invoker = new Invoker([10, 20, 30, 40, 50], (item) => ({
            command: useCommand(
                async () => await new Promise((resolve, reject) => {
                    if (item === 10 || item === 20 || item === 50) {
                        setTimeout(() => {
                            reject(new Error(`reject with error - ${item}`));
                        }, item);
                        return;
                    }
                    setTimeout(resolve, item, item);
                }),
            ),
        }));

        invoker.strategy(InvokerStrategies.any);
        const res = await invoker.limit({ concurrent: 2 }).parallel();
        expect(res).toEqual([30]);

        await new Promise((resolve) => {
            setTimeout(resolve, 100);
        });

        expect(invoker.tasks[0].status).toEqual(TTaskStatus.rejected);
        expect(invoker.tasks[1].status).toEqual(TTaskStatus.rejected);
        expect(invoker.tasks[2].status).toEqual(TTaskStatus.fulfilled);
        expect(invoker.tasks[3].status).toEqual(TTaskStatus.rejected);
    });

    it('any strategy fails with AggregateError if there are no successful tasks', async () => {
        const invoker = new Invoker([10, 20, 30], (item) => ({
            command: useCommand(
                async () => await new Promise((resolve, reject) => {
                    setTimeout(() => {
                        reject(new Error(`reject with error - ${item}`));
                    }, item);
                }),
            ),
        }));

        invoker.strategy(InvokerStrategies.any);
        await expect(invoker.parallel()).rejects.toMatchObject({
            message: 'No Task in Invoker was resolved',
            errors: [
                { message: 'reject with error - 10' },
                { message: 'reject with error - 20' },
                { message: 'reject with error - 30' },
            ],
        });

        expect(invoker.tasks[0].status).toEqual(TTaskStatus.rejected);
        expect(invoker.tasks[1].status).toEqual(TTaskStatus.rejected);
        expect(invoker.tasks[2].status).toEqual(TTaskStatus.rejected);
    });
});
