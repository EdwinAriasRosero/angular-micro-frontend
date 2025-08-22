import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppCore } from './app/app-core';

bootstrapApplication(AppCore, appConfig)
  .catch((err) => console.error(err));
