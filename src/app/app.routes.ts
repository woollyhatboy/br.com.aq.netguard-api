import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.page').then(m => m.LoginPage),
  },
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell.component').then(m => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.page').then(m => m.DashboardPage),
        canActivate: [roleGuard(['Admin', 'Manager'])],
      },
      {
        path: 'regions',
        loadComponent: () => import('./features/regions/regions-list.page').then(m => m.RegionsListPage),
      },
      {
        path: 'regions/:id',
        loadComponent: () => import('./features/regions/region-detail.page').then(m => m.RegionDetailPage),
      },
      {
        path: 'alerts',
        loadComponent: () => import('./features/alerts/alerts.page').then(m => m.AlertsPage),
      },
      {
        path: 'equipments',
        loadComponent: () => import('./features/equipments/equipments.page').then(m => m.EquipmentsPage),
        canActivate: [roleGuard(['Admin', 'Operator'])],
      },
      {
        path: 'settings',
        loadComponent: () => import('./features/settings/settings.page').then(m => m.SettingsPage),
      },
    ],
  },
  { path: '**', redirectTo: 'login' },
];
