import { Routes } from '@angular/router';
import { Table } from './table/table';
import { Card } from './card/card';
import { Aside } from './aside/aside';

export const routes: Routes = [
    { path: '', component: Card },
    { path: 'table', component: Table },
    { path: 'aside', component: Aside },
];
