import { Component, OnDestroy, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { collection, doc, getDoc, onSnapshot, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { AuthService } from '../auth.service';
import { PLANS } from '../firebase.config';

const DAY = 86400000;

@Component({
  standalone: true, imports: [DatePipe],
  template: `
  <main class="wrap"><h1>Admin</h1>

    <h2>Payments waiting for approval</h2>
    @if (!pending().length) { <p class="muted">Nothing waiting.</p> }
    @for (p of pending(); track p.id) {
      <div class="card" style="margin-bottom:10px">
        <p><b>{{p.email}}</b> wants <b>{{p.plan}}</b> (৳{{p.amount}})<br>
          TrxID <b>{{p.trxId}}</b>, from {{p.phone}}, sent {{p.createdAt | date:'medium'}}</p>
        <p class="muted">Open your bKash app and check this id and amount before you approve.</p>
        <button class="btn" [disabled]="busy()" (click)="approve(p)">Approve</button>
        <button class="ghost" [disabled]="busy()" (click)="reject(p)">Reject</button>
      </div>
    }
    @if (msg()) { <p [class]="bad() ? 'err' : 'ok'" role="status">{{msg()}}</p> }

    <h2>Studio file</h2>
    <div class="card">
      <p class="muted">Choose the <b>index.html</b> made by <code>node scripts/make-studio.mjs</code>. It is compressed and stored so only paying users can read it.</p>
      <input type="file" id="sf" accept=".html" (change)="upload($event)" aria-label="Studio file">
      @if (up()) { <p role="status">{{up()}}</p> }
    </div>
  </main>`,
})
export class AdminComponent implements OnDestroy {
  private auth = inject(AuthService);
  pending = signal<any[]>([]); busy = signal(false); msg = signal(''); bad = signal(false); up = signal('');
  private un = onSnapshot(query(collection(this.auth.db, 'payments'), where('status', '==', 'pending')),
    s => this.pending.set(s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a: any, b: any) => a.createdAt - b.createdAt)), e => { this.msg.set('Could not read payments: ' + e.message); this.bad.set(true); });
  ngOnDestroy() { this.un(); }

  async approve(p: any) {
    const plan = PLANS.find(x => x.id === p.plan); if (!plan) return;
    this.busy.set(true); this.msg.set('');
    try {
      const sref = doc(this.auth.db, 'subscriptions', p.uid), prev = await getDoc(sref);
      const base = Math.max(Date.now(), prev.exists() ? prev.data()['expiresAt'] || 0 : 0);
      await setDoc(sref, { status: 'active', plan: p.plan, expiresAt: base + plan.days * DAY, updatedAt: Date.now() });
      await updateDoc(doc(this.auth.db, 'payments', p.id), { status: 'approved', approvedAt: Date.now() });
      this.msg.set('Approved ' + p.email); this.bad.set(false);
    } catch (e: any) { this.msg.set('Failed: ' + e.message); this.bad.set(true); } finally { this.busy.set(false); }
  }
  async reject(p: any) {
    this.busy.set(true);
    try { await updateDoc(doc(this.auth.db, 'payments', p.id), { status: 'rejected' }); } catch (e: any) { this.msg.set('Failed: ' + e.message); this.bad.set(true); } finally { this.busy.set(false); }
  }

  /* gzip the page, cut it into parts of about 700 KB of text, and store each part as one document */
  async upload(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0]; if (!f) return;
    try {
      this.up.set('Compressing...');
      const gz = new Uint8Array(await new Response(f.stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer());
      let b64 = ''; for (let i = 0; i < gz.length; i += 0x8000) b64 += String.fromCharCode(...gz.subarray(i, i + 0x8000));
      b64 = btoa(b64);
      const SIZE = 700000, n = Math.ceil(b64.length / SIZE);
      for (let i = 0; i < n; i++) { this.up.set(`Uploading part ${i + 1} of ${n}...`); await setDoc(doc(this.auth.db, 'studio', 'p' + i), { d: b64.slice(i * SIZE, (i + 1) * SIZE) }); }
      await setDoc(doc(this.auth.db, 'studio', 'meta'), { parts: n, bytes: f.size, updatedAt: Date.now() });
      this.up.set(`Done. ${(f.size / 1048576).toFixed(1)} MB stored in ${n} parts.`);
    } catch (e: any) { this.up.set('Upload failed: ' + e.message); }
  }
}
