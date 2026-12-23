import { Component, inject, signal } from '@angular/core';
import { NavigationCancel, NavigationEnd, NavigationError, NavigationStart, Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root', standalone: true, imports: [RouterOutlet, RouterLink],
  template: `
    @if (!hideNav()) {
      <header class="top">
        <a routerLink="/" class="brand">Golpo Studio</a>
        <nav>
          @if (!auth.ready()) { <span class="spin sm" role="status" aria-label="Loading"></span> }
          @else if (auth.user()) {
            <a routerLink="/studio">Studio</a><a routerLink="/account">Account</a>@if (auth.isAdmin()) { <a routerLink="/admin">Admin</a> }
            <button class="ghost" (click)="out()">Log out</button>
          } @else { <a routerLink="/login">Log in</a><a routerLink="/login" [queryParams]="{m:'signup'}" class="btn">Sign up</a> }
        </nav>
      </header>
    }
    @if (!auth.ready()) { <div class="loadpage" [class.full]="hideNav()" role="status"><span class="spin"></span><p class="muted">Loading...</p></div> }
    <router-outlet />`,
})
export class AppComponent {
  auth = inject(AuthService); private router = inject(Router);
  /** where we are going (set when a navigation starts), so the top bar is not drawn for a moment on its way to the studio */
  private target = signal(location.pathname);
  constructor() {
    this.router.events.subscribe(e => {
      if (e instanceof NavigationStart) this.target.set(e.url);
      else if (e instanceof NavigationEnd) this.target.set(e.urlAfterRedirects);
      else if (e instanceof NavigationCancel || e instanceof NavigationError) this.target.set(this.router.url);
    });
  }
  hideNav() { return this.target().startsWith('/studio'); }
  async out() { await this.auth.logout(); this.router.navigateByUrl('/'); }
}
