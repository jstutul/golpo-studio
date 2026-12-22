import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  standalone: true, imports: [RouterLink],
  template: `
  <main class="wrap narrow">
    @if (ok) {
      <h1>Payment received</h1>
      <p>{{ auth.active() ? 'Your plan is active.' : 'We are confirming your payment with the bank. This page updates by itself in a few seconds.' }}</p>
      <p><a routerLink="/studio" class="btn">Open the studio</a></p>
    } @else {
      <h1>Payment not completed</h1><p>No money was taken, or the payment was cancelled.</p>
      <p><a routerLink="/pricing" class="btn">Try again</a></p>
    }
  </main>`,
})
export class PaidComponent { auth = inject(AuthService); ok = inject(ActivatedRoute).snapshot.queryParamMap.get('r') === 'ok'; }
