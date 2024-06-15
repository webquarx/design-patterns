import Invoker from '../../Invoker';
import { useCommand } from '../../../command/useCommand';
import InvokerStrategies from '../../strategy/InvokerStrategies';
import { TTaskStatus } from '../../TInvoker';

describe('Invoker race strategy', () => {
    it('race strategy with empty tasks returns an empty array', async () => {
        const invoker = new Invoker([]);
        invoker.strategy(InvokerStrategies.race);

        const res = await invoker.parallel();

        expect(res).toEqual([]);
    });

    it('race strategy successes with one successful task', async () => {
        const invoker = new Invoker([10], (item) => ({
            command: useCommand(
                async () => await new Promise((resolve) => {
                    setTimeout(resolve, item, item);
                }),
            ),
        }));

        invoker.strategy(InvokerStrategies.race);
        const res = await invoker.parallel();
        expect(res).toEqual(10);
        expect(invoker.tasks[0].status).toEqual(TTaskStatus.fulfilled);
    });

    it('race strategy rejects with one error task', async () => {
        const invoker = new Invoker([10], (item) => ({
            command: useCommand(
                async () => await new Promise((resolve, reject) => {
                    setTimeout(() => {
                        reject(new Error(`reject with error - ${item}`));
                    }, item);
                }),
            ),
        }));

        invoker.strategy(InvokerStrategies.race);
        await expect(invoker.parallel()).rejects.toThrow('reject with error - 10');
        expect(invoker.tasks[0].status).toEqual(TTaskStatus.rejected);
    });

    it('race strategy successes if the first successful task', async () => {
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

        invoker.strategy(InvokerStrategies.race);
        const res = await invoker.parallel();
        expect(res).toEqual(10);
        expect(invoker.tasks[0].status).toEqual(TTaskStatus.fulfilled);
        expect(invoker.tasks[1].status).toEqual(TTaskStatus.rejected);
        expect(invoker.tasks[2].status).toEqual(TTaskStatus.rejected);
    });

    it('race strategy rejects if the first task was rejected', async () => {
        const invoker = new Invoker([30, 20, 40], (item) => ({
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

        invoker.strategy(InvokerStrategies.race);
        await expect(invoker.parallel()).rejects.toThrow('reject with error - 20');

        await new Promise((resolve) => {
            setTimeout(resolve, 50);
        });

        expect(invoker.tasks[0].status).toEqual(TTaskStatus.fulfilled);
        expect(invoker.tasks[1].status).toEqual(TTaskStatus.rejected);
        expect(invoker.tasks[2].status).toEqual(TTaskStatus.rejected);
    });
});
