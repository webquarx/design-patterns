import { IInvokerStrategy } from '../TInvoker';

const all: IInvokerStrategy = (task) => !task.result?.error;
const any: IInvokerStrategy = (task) => !!task.result?.error;
const allSettled: IInvokerStrategy = () => true;
const race: IInvokerStrategy = () => false;

export default {
    all, allSettled, any, race,
};

export {
    all, allSettled, any, race,
};
