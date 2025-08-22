import { inject, ChangeDetectorRef } from "@angular/core";
import { MessagingService } from "@interop-messaging";
import { BehaviorSubject } from "rxjs";
import { OptionsMessage, InvokableMethod } from "./messaging.types";

export function interopReadOnlySubject<T>(channel: string,
    initialValue: T,
    options: OptionsMessage<T> = { refreshSubject: true }) {

    const messagingService = inject(MessagingService);
    const cdr = inject(ChangeDetectorRef)

    const subjectId = crypto.randomUUID();
    const subject = new BehaviorSubject<T>(initialValue as T);

    subject.value
    messagingService.subscribe(channel, (data: InvokableMethod<T>) => {
        if (data.invokerId !== subjectId) {
            subject.next(data.message as T);

            if (!!options.refreshSubject) {
                cdr.markForCheck();
            }
        }
    });

    function subjectWrapper() {
        return subject.value;
    }

    subjectWrapper.asObservable = () => subject.asObservable();
    subjectWrapper._subject = subject;
    subjectWrapper._id = subjectId;

    return subjectWrapper;
}



export function interopSubject<T>(channel: string,
    initialValue: T,
    options: OptionsMessage<T> = { refreshSubject: true }) {

    const messagingService = inject(MessagingService);

    let subjectWrapper: any = interopReadOnlySubject(channel, initialValue, options);

    subjectWrapper.set = (value: T) => {
        subjectWrapper._subject.next(value);
        messagingService.invoke(channel, subjectWrapper._subject.value, subjectWrapper._id);
    }

    subjectWrapper.update = (updateFn: (value: T) => T) => {
        subjectWrapper._subject.next(updateFn);
        messagingService.invoke(channel, subjectWrapper._subject.value, subjectWrapper._id);
    }

    if (options?.main) {
        messagingService.invoke(channel, subjectWrapper._subject.value, subjectWrapper._id);
    }

    return subjectWrapper;
}
