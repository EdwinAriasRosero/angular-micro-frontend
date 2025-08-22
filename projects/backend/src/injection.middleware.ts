import { EnvironmentProviders, Provider, provideZonelessChangeDetection, runInInjectionContext } from "@angular/core";
import { createApplication } from "@angular/platform-browser";
import { Application } from "express";

export const injectableApp = (app: Application, providers: Array<Provider | EnvironmentProviders>) => {

    const parentInjectorPromise = createApplication({
        providers: [
            provideZonelessChangeDetection(),
            providers
        ]
    }).then(appRef => appRef.injector);

    return {
        get(name: string, fn: (req: any, res: any, next: any) => any) {

            app.get(name, async (req: any, res: any, next: any) => {
                const parentInjector = await parentInjectorPromise;
                runInInjectionContext(parentInjector, async () => {
                    return fn(req, res, next);
                });
            })
        }
    }
}