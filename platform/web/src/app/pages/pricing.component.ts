import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';
import { PLANS } from '../firebase.config';

@Component({
  standalone: true,
  template: `
  <main class="wrap">
    <h1>Choose a plan</h1>
    <p class="muted">Your account is ready. Pay once for the period you pick and the studio opens right away.</p>
    @if (auth.active()) { <p class="ok">Your plan is active. <a href="javascript:void 0" (click)="open()">Open the studio</a></p> }
    <div class="grid">
      @for (p of plans; track p.id) {
        <div class="card" [class.best]="p.best">
          <h3>{{p.name}}</h3><p class="price">৳{{p.price}}</p><p>{{p.note}}</p>
          <button class="btn" [disabled]="busy()" (click)="pay(p.id)">{{ auth.active() ? 'Extend with ' : 'Pay for ' }}{{p.name}}</button>
        </div>
      }
    </div>
    @if (err()) { <p class="err" role="alert">{{err()}}</p> }
  </main>`,
})
export class PricingComponent {
  auth = inject(AuthService); private router = inject(Router);
  plans = PLANS; busy = signal(false); err = signal('');
  open() { this.router.navigateByUrl('/studio'); }
  async pay(plan: string) {
    this.err.set(''); this.busy.set(true);
    try { location.href = await this.auth.startPayment(plan); }
    catch { this.err.set('Could not start the payment. Try again in a moment.'); this.busy.set(false); }
  }
}
