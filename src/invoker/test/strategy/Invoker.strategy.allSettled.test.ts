import Invoker from '../../Invoker';
import { useCommand } from '../../../command/useCommand';
import InvokerStrategies from '../../strategy/InvokerStrategies';
import { TTaskStatus } from '../../TInvoker';

describe('Invoker.execute', () => {
    it('allSettled strategy with the empty tasks returns an empty array', async () => {
        const invoker = new Invoker([]);
        invoker.strategy(InvokerStrategies.allSettled);

        const res = await invoker.parallel();

        expect(res).toEqual([]);
    });

    it('allSettled strategy always successes, all tasks are settled', async () => {
        const invoker = new Invoker([10, 20, 30, 10, 20, 30], (item) => ({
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

        invoker.strategy(InvokerStrategies.allSettled);
        invoker.limit({ concurrent: 2 });
        const res = await invoker.parallel();
        expect(res).toMatchObject([
            { value: 10 },
            { error: { message: 'reject with error - 20' } },
            { value: 30 },
            { value: 10 },
            { error: { message: 'reject with error - 20' } },
            { value: 30 },
        ]);

        expect(invoker.tasks[0].status).toEqual(TTaskStatus.fulfilled);
        expect(invoker.tasks[1].status).toEqual(TTaskStatus.rejected);
        expect(invoker.tasks[2].status).toEqual(TTaskStatus.fulfilled);
        expect(invoker.tasks[3].status).toEqual(TTaskStatus.fulfilled);
        expect(invoker.tasks[4].status).toEqual(TTaskStatus.rejected);
        expect(invoker.tasks[5].status).toEqual(TTaskStatus.fulfilled);
    });
});
