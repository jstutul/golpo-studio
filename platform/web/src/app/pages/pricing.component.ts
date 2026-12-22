import { Component, OnDestroy, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { collection, doc, onSnapshot, query, setDoc, where } from 'firebase/firestore';
import { AuthService } from '../auth.service';
import { PAY, PLANS } from '../firebase.config';

@Component({
  standalone: true, imports: [FormsModule, DatePipe],
  template: `
  <main class="wrap">
    <h1>Choose a plan</h1>
    <p class="muted">Pay with bKash, then send us the transaction id. We check it and open your studio, usually within a few hours.</p>
    @if (auth.active()) { <p class="ok">Your plan is active. <a href="javascript:void 0" (click)="open()">Open the studio</a></p> }

    <div class="grid">
      @for (p of plans; track p.id) {
        <div class="card" [class.best]="p.best || chosen()===p.id">
          <h3>{{p.name}}</h3><p class="price">৳{{p.price}}</p><p>{{p.note}}</p>
          <button class="btn" (click)="chosen.set(p.id)">{{ auth.active() ? 'Extend with ' : 'Choose ' }}{{p.name}}</button>
        </div>
      }
    </div>

    @if (chosen(); as pid) {
      <form class="card form" (ngSubmit)="send(pid)">
        <h3>Step 1. Send ৳{{ price(pid) }} by bKash</h3>
        <p>Number: <b>{{pay.bkashNumber}}</b> ({{pay.bkashType}}). Put your email in the reference if you can.</p>
        <h3>Step 2. Tell us the transaction id</h3>
        <label for="tx">bKash Transaction ID (TrxID)</label><input id="tx" name="tx" [(ngModel)]="trx" required autocomplete="off" placeholder="e.g. 9A1B2C3D4E">
        <label for="ph">The bKash number you paid from</label><input id="ph" name="ph" [(ngModel)]="phone" required autocomplete="tel" inputmode="tel">
        @if (err()) { <p class="err" role="alert">{{err()}}</p> }
        <button class="btn" [disabled]="busy()">Send for approval</button>
        <p class="muted">{{pay.support}}</p>
      </form>
    }

    @if (list().length) {
      <h2>Your payments</h2>
      <div class="card">
        @for (p of list(); track p.id) {
          <p><b>{{p.plan}}</b> ৳{{p.amount}} · {{p.trxId}} · {{p.createdAt | date:'medium'}} ·
            <span [class]="p.status==='approved' ? 'ok' : p.status==='rejected' ? 'err' : 'muted'">{{ p.status==='pending' ? 'waiting for approval' : p.status }}</span></p>
        }
      </div>
    }
  </main>`,
})
export class PricingComponent implements OnDestroy {
  auth = inject(AuthService); private router = inject(Router);
  plans = PLANS; pay = PAY; chosen = signal(''); busy = signal(false); err = signal(''); list = signal<any[]>([]);
  trx = ''; phone = '';
  private un = onSnapshot(query(collection(this.auth.db, 'payments'), where('uid', '==', this.auth.user()!.uid)),
    s => this.list.set(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => b.createdAt - a.createdAt)), () => {});
  ngOnDestroy() { this.un(); }
  price(id: string) { return PLANS.find(p => p.id === id)!.price; }
  open() { this.router.navigateByUrl('/studio'); }
  async send(plan: string) {
    const t = this.trx.trim().toUpperCase().replace(/\s+/g, '');
    if (t.length < 6 || t.length > 40 || /[\/]/.test(t)) { this.err.set('Check the transaction id.'); return; }
    this.err.set(''); this.busy.set(true);
    try {
      await setDoc(doc(this.auth.db, 'payments', t), { uid: this.auth.user()!.uid, email: this.auth.user()!.email || '', plan, amount: this.price(plan), trxId: t, phone: this.phone.trim(), status: 'pending', createdAt: Date.now() });
      this.trx = ''; this.phone = ''; this.chosen.set('');
    } catch { this.err.set('Could not send it. This transaction id may already be used.'); } finally { this.busy.set(false); }
  }
}
