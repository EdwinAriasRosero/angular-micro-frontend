import { inject, Injectable, NgZone } from '@angular/core';
import { DispatchableMethod, SubscriptionMethod, MessageEventMethod, CallbackMethod, UnSubscribable, InvokableMethod, OptionsMessage, WritableSignalWrapper, ReadonlySignalWrapper } from './messaging.types';

const DISPATCH = 'DISPATCH';
const SUBSCRIBE = 'SUBSCRIBE';
const NOTIFY_CHANGES = 'NOTIFY_CHANGES';

@Injectable({
    providedIn: 'root'
})
export class MessagingService {
    private zone = inject(NgZone, { optional: true });
    private dispatchedCache: DispatchableMethod<any>[] = [];
    private scopeSubscriptions: SubscriptionMethod<any>[] = [];

    constructor() {

        window.addEventListener('message', (event: MessageEvent) => {

            const data = event.data as MessageEventMethod<any>;

            if (data.type === DISPATCH) {
                this.addDispatchCache(data);
            }

            if ([DISPATCH, SUBSCRIBE].includes(data.type)) {
                let currentPayload = this.getDispatchedCache(data);

                if (currentPayload) {
                    this.notifyMainWindow({
                        type: NOTIFY_CHANGES,
                        payload: currentPayload
                    });
                }
            }

            if (data.type === NOTIFY_CHANGES) {
                this.scopeSubscriptions
                    .filter(subscription => subscription.channel === '*' || subscription.channel === data.payload.channel)
                    .forEach(subscription => {
                        this.run(subscription.callback, data.payload.message);
                        this.notifyChildrenFrames(data)
                    });
            }
        });
    }

    /**
     * Dispatches a message to a specific channel.
     * @param channel The channel to dispatch the message to.
     * @param payload The data to send with the message.
     */
    dispatch<T>(channel: string, payload: T): void {
        this.notifyMainWindow({
            type: DISPATCH,
            payload: { channel, message: payload },
        });
    }

    /**
     * Subscribes to a specific channel to receive messages.
     * @param channel The channel to subscribe to.
     * @param callback The function to execute when a message is received.
     * @returns An object with an `unSubscribe` method to stop listening for messages.
     */
    subscribe<T>(channel: string, callback: CallbackMethod<T, void>): UnSubscribable {
        const subscription = { channel, callback };
        this.scopeSubscriptions.push(subscription);

        this.notifyMainWindow({
            type: SUBSCRIBE,
            payload: { channel }
        });

        return {
            unSubscribe: () => {
                this.scopeSubscriptions = this.scopeSubscriptions.filter(x => x !== subscription);
            }
        }
    }

    /**
     * Invokes a method on a remote context and returns a promise that resolves with the result.
     * @param channel The channel to invoke the method on.
     * @param params The parameters to pass to the method.
     * @returns A promise that resolves with the result of the method invocation.
     */
    async invoke<T, R>(channel: string, params: T, invokerId?: string): Promise<R> {
        const newData: InvokableMethod<T> = { message: params, invokerId: invokerId ?? crypto.randomUUID() };
        this.dispatch(channel, newData);

        return new Promise<R>((resolve) => {
            const subscription = this.subscribe(`invoker-${channel}-${newData.invokerId}`, (params: InvokableMethod<T>) => {
                if (params.invokerId === newData.invokerId) {
                    resolve(params.message as R);
                    subscription.unSubscribe();
                }
            })
        });
    }

    /**
     * Defines a method that can be invoked from a remote context.
     * @param channel The channel to define the method on.
     * @param callback The function to execute when the method is invoked.
     */
    define<T, R>(channel: string, callback: CallbackMethod<T, R>): void {
        this.subscribe(channel, (params: InvokableMethod<T>) => {
            const result: InvokableMethod<R> = {
                message: callback(params.message as T),
                invokerId: params.invokerId
            };
            this.dispatch(`invoker-${channel}-${params.invokerId}`, result);
        })
    }

    /**
     * Runs a callback function, ensuring it runs within the Angular zone if available.
     * @param callback The function to execute.
     * @param payload The data to pass to the callback function.
     */
    private run<T>(callback: CallbackMethod<T, void>, payload: T): void {
        if (this.zone) {
            this.zone.run(() => callback(payload));
        } else {
            callback(payload);
        }
    }

    /**
     * Notifies the main window and all frames of a message.
     * @param message The message to send.
     */
    private notifyChildrenFrames<T>(message: MessageEventMethod<T>): void {
        window.document.querySelectorAll('lib-messaging').forEach(libMmessaging => {
            const iframe = libMmessaging.querySelector('iframe');
            iframe?.contentWindow?.postMessage(message, '*');
        })
    }

    /**
     * Notifies the main window of a message.
     * @param message The message to send.
     */
    private notifyMainWindow<T>(message: MessageEventMethod<T>): void {
        (window.top ?? window).postMessage(message, '*');
    }

    /**
     * Adds a dispatched message to the cache.
     * @param data The message data to add to the cache.
     */
    private addDispatchCache<T>(data: MessageEventMethod<T>): void {
        let currentPayload = this.getDispatchedCache(data);

        this.dispatchedCache = currentPayload
            ? this.dispatchedCache.map(cache => cache === currentPayload ? { ...cache, ...data.payload } : cache)
            : this.dispatchedCache = [...this.dispatchedCache, { ...data.payload }];
    }

    /**
     * Gets a dispatched message from the cache.
     * @param data The message data to use to find the cached message.
     * @returns The cached message, or undefined if not found.
     */
    private getDispatchedCache<T>(data: MessageEventMethod<T>): DispatchableMethod<T> | undefined {
        return this.dispatchedCache.find(y => y.channel === data.payload?.channel);
    }
}