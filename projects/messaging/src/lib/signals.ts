import { inject, signal } from "@angular/core";
import { MessagingService } from "@interop-messaging";
import { InvokableMethod, OptionsMessage } from "./messaging.types";

/**
 * Creates a signal that can be shared across different contexts (e.g., microfrontends, browser tabs).
 * This method is a wrapper around Angular's `signal` but extends its functionality to allow communication
 * between different parts of an application that do not share the same memory space.
 *
 * It works by leveraging the `subscribe` and `invoke` methods of the `MessagingService` to send and receive
 * updates to the signal's value. When a signal is updated, it notifies all other instances of the same signal
 * across different contexts, ensuring that the state remains synchronized.
 *
 * This is particularly useful for applications that use effects and computed signals, as it allows them to
 * react to state changes that originate from other contexts.
 *
 * @param channel The channel to use for communication. This should be a unique identifier for the signal.
 * @param initialValue The initial value of the signal.
 * @param options Options for creating the signal.
 * @param options.main A boolean indicating whether this is the main signal instance. The main instance is responsible for notifying other instances of changes.
 * @param options.signalOptions Options for creating the underlying Angular signal.
 * @returns A wrapper around an Angular signal that can be used to get and set the signal's value.
 */
export function interopSignal<T>(channel: string, initialValue: T, options?: OptionsMessage<T>) {
    const messagingService = inject(MessagingService);

    let signalWrapper: any = interopReadOnlySignal(channel, initialValue, options);

    signalWrapper.set = (value: T) => {
        signalWrapper._signal.set(value);
        messagingService.invoke(channel, signalWrapper._signal(), signalWrapper._id);
    }

    signalWrapper.update = (updateFn: (value: T) => T) => {
        signalWrapper._signal.update(updateFn);
        messagingService.invoke(channel, signalWrapper._signal(), signalWrapper._id);
    }

    if (options?.main) {
        messagingService.invoke(channel, signalWrapper._signal(), signalWrapper._id);
    }

    return signalWrapper;
}

/**
 * Creates a signal that can be shared across different contexts (e.g., microfrontends, browser tabs).
 * This method is a wrapper around Angular's `signal` but extends its functionality to allow communication
 * between different parts of an application that do not share the same memory space.
 *
 * It works by leveraging the `subscribe` method of the `MessagingService` to receive
 * updates to the signal's value.
 *
 * This is particularly useful for applications that use effects and computed signals, as it allows them to
 * react to state changes that originate from other contexts.
 *
 * @param channel The channel to use for communication. This should be a unique identifier for the signal.
 * @param initialValue The initial value of the signal.
 * @param options Options for creating the signal.
 * @param options.main A boolean indicating whether this is the main signal instance. The main instance is responsible for notifying other instances of changes.
 * @param options.signalOptions Options for creating the underlying Angular signal.
 * @returns A wrapper around an Angular signal that can be used to get the signal's value.
 */
export function interopReadOnlySignal<T>(channel: string, initialValue: T, options?: Omit<OptionsMessage<T>, "main">) {
    const messagingService = inject(MessagingService);

    const signalId = crypto.randomUUID();
    const signalT = signal<T>(initialValue as T, options?.signalOptions);

    messagingService.subscribe(channel, (data: InvokableMethod<T>) => {
        if (data.invokerId !== signalId) {
            signalT.set(data.message as T);
        }
    });

    function signalWrapper() {
        return signalT();
    }

    signalWrapper._signal = signalT;
    signalWrapper._id = signalId;

    return signalWrapper;
}