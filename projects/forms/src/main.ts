import { bootstrapApplication } from '@angular/platform-browser';
import { appConfig } from './app/app.config';
import { AppForms } from './app/app-forms';

bootstrapApplication(AppForms, appConfig)
  .catch((err) => console.error(err));
