import { Routes } from '@angular/router';
import { MicroFrontend } from './micro-frontend/micro-frontend';

export const routes: Routes = [
    { path: '', redirectTo: 'core', pathMatch: 'full' },
    { title: 'Core', path: 'core', component: MicroFrontend, data: { url: 'http://localhost:4201' } },
    { title: 'Forms', path: 'forms', component: MicroFrontend, data: { url: 'http://localhost:4202' } },
    { title: 'Forms table', path: 'forms-table', component: MicroFrontend, data: { url: 'http://localhost:4202/table' } },
    { title: 'Oracle', path: 'oracle', component: MicroFrontend, data: { url: 'http://localhost:4203' } },
];
