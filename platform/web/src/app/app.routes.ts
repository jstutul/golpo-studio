import { Routes } from '@angular/router';
import { admin, loggedIn, subscribed } from './guards';

export const routes: Routes = [
  { path: '', loadComponent: () => import('./pages/home.component').then(m => m.HomeComponent) },
  { path: 'login', loadComponent: () => import('./pages/login.component').then(m => m.LoginComponent) },
  { path: 'pricing', canActivate: [loggedIn], loadComponent: () => import('./pages/pricing.component').then(m => m.PricingComponent) },
  { path: 'studio', canActivate: [subscribed], loadComponent: () => import('./pages/studio.component').then(m => m.StudioComponent) },
  { path: 'account', canActivate: [loggedIn], loadComponent: () => import('./pages/account.component').then(m => m.AccountComponent) },
  { path: 'admin', canActivate: [admin], loadComponent: () => import('./pages/admin.component').then(m => m.AdminComponent) },
  { path: '**', redirectTo: '' },
];
