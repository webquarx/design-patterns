import Invoker from '../../Invoker';
import { useCommand } from '../../../command/useCommand';
import { TTaskStatus } from '../../TInvoker';

describe('Invoker.strategy', () => {
    it('all strategy is default', async () => {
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

        await expect(invoker.parallel()).rejects.toThrow('reject with error - 20');

        await new Promise((resolve) => {
            setTimeout(resolve, 50);
        });

        expect(invoker.tasks[2].status).toEqual(TTaskStatus.rejected);
    });
});
