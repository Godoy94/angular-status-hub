import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    title: 'Status Hub — Status de infraestrutura cloud e dev',
    loadComponent: () => import('./pages/status-page/status-page').then((m) => m.StatusPageComponent),
  },
  { path: '**', redirectTo: '' },
];
