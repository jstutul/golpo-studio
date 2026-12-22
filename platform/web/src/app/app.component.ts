import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root', standalone: true, imports: [RouterOutlet, RouterLink],
  template: `
    @if (!hideNav()) {
      <header class="top">
        <a routerLink="/" class="brand">Golpo Studio</a>
        <nav>
          @if (auth.user()) {
            <a routerLink="/studio">Studio</a><a routerLink="/account">Account</a>@if (auth.isAdmin()) { <a routerLink="/admin">Admin</a> }
            <button class="ghost" (click)="out()">Log out</button>
          } @else { <a routerLink="/login">Log in</a><a routerLink="/login" [queryParams]="{m:'signup'}" class="btn">Sign up</a> }
        </nav>
      </header>
    }
    <router-outlet />`,
})
export class AppComponent {
  auth = inject(AuthService); private router = inject(Router);
  hideNav() { return this.router.url.startsWith('/studio'); }
  async out() { await this.auth.logout(); this.router.navigateByUrl('/'); }
}
