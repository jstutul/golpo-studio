import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  standalone: true, imports: [RouterLink, DatePipe],
  template: `
  <main class="wrap narrow"><h1>Your account</h1>
    <div class="card">
      <p><b>{{ auth.user()?.displayName || 'Your name not set' }}</b><br><span class="muted">{{ auth.user()?.email }}</span></p>
      @if (auth.active()) { <p class="ok">Plan: {{ auth.sub()?.plan }}. Active until {{ auth.sub()?.expiresAt | date:'mediumDate' }}.</p> }
      @else if (auth.sub()) { <p class="err">Your plan ended on {{ auth.sub()?.expiresAt | date:'mediumDate' }}.</p> }
      @else { <p>No plan yet.</p> }
      <a routerLink="/pricing" class="btn">{{ auth.active() ? 'Extend plan' : 'Choose a plan' }}</a>
    </div></main>`,
})
export class AccountComponent { auth = inject(AuthService); }
