import { Routes } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'home',
    canActivate: [authGuard],
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: 'talleres',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/talleres/talleres.page').then((m) => m.TalleresPage),
  },
  {
    path: 'constancias',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/constancias/constancias.page').then((m) => m.ConstanciasPage),
  },
  {
    path: 'avisos',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/avisos/avisos.page').then((m) => m.AvisosPage),
  },
  {
    path: 'alumnos',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/alumnos/alumnos.page').then((m) => m.AlumnosPage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
];
