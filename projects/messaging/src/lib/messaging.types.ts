import { CreateSignalOptions, Signal } from "@angular/core";

export interface MessageEventMethod<T> {
    type: string;
    payload: DispatchableMethod<T>;
}

export interface InvokableMethod<T> extends Omit<DispatchableMethod<T>, 'channel'> {
    invokerId?: string;
}

export interface DispatchableMethod<T> {
    channel: string;
    message?: T;
}

export interface SubscriptionMethod<T> {
    channel: string;
    callback: CallbackMethod<T, void>;
}

export type CallbackMethod<T, R> = (payload: T) => R;
export type UnSubscribable = { unSubscribe: () => void };

export type OptionsMessage<T> = {
    main?: boolean,
    signalOptions?: CreateSignalOptions<T> | undefined;
    refreshSubject?: boolean;
}

export type WritableSignalWrapper<T> = ReadonlySignalWrapper<T> & {
    set(value: T): void;
    update(updateFn: (value: T) => T): void;
};

export type ReadonlySignalWrapper<T> = {
    (): T;
    _signal: Signal<T>;
    _id: string;
};