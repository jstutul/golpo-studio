import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

export const loggedIn: CanActivateFn = async () => {
  const a = inject(AuthService), r = inject(Router); await a.whenReady();
  return a.user() ? true : r.createUrlTree(['/login']);
};
export const subscribed: CanActivateFn = async () => {
  const a = inject(AuthService), r = inject(Router); await a.whenReady();
  if (!a.user()) return r.createUrlTree(['/login']);
  if (a.locked()) return r.createUrlTree(['/account']);
  return a.active() ? true : r.createUrlTree(['/pricing']);
};
export const admin: CanActivateFn = async () => {
  const a = inject(AuthService), r = inject(Router); await a.whenReady();
  return a.isAdmin() ? true : r.createUrlTree(['/']);
};
