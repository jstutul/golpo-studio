import { Component, OnDestroy, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { collection, doc, getDoc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { AuthService } from '../auth.service';
import { PLANS } from '../firebase.config';

const DAY = 86400000;
type Tab = 'pay' | 'users' | 'studio';

@Component({
  standalone: true, imports: [DatePipe, FormsModule],
  template: `
  <main class="wrap"><h1>Admin</h1>
    <div class="tabs" role="tablist">
      <button role="tab" [class.on]="tab()==='pay'" (click)="tab.set('pay')">Payments @if (pending().length) { <span class="pill">{{pending().length}}</span> }</button>
      <button role="tab" [class.on]="tab()==='users'" (click)="tab.set('users')">Users ({{users().length}})</button>
      <button role="tab" [class.on]="tab()==='studio'" (click)="tab.set('studio')">Studio file</button>
    </div>
    @if (msg()) { <p [class]="bad() ? 'err' : 'ok'" role="status">{{msg()}}</p> }

    @if (tab()==='pay') {
      <h2>Waiting for approval</h2>
      @if (!pending().length) { <p class="muted">Nothing waiting.</p> }
      @for (p of pending(); track p.id) {
        <div class="card" style="margin-bottom:10px">
          <p><b>{{p.email}}</b> wants <b>{{p.plan}}</b> (৳{{p.amount}})<br>TrxID <b>{{p.trxId}}</b>, from {{p.phone}}, sent {{p.createdAt | date:'medium'}}</p>
          <p class="muted">Check this id and amount in your bKash app before you approve.</p>
          <button class="btn" [disabled]="busy()" (click)="approve(p)">Approve</button>
          <button class="ghost" [disabled]="busy()" (click)="reject(p)">Reject</button>
        </div>
      }
      <h2>All payments</h2>
      <div class="bar">
        <label for="pf" class="muted">Show</label>
        <select id="pf" [ngModel]="pf()" (ngModelChange)="pf.set($event)"><option value="all">All</option><option value="pending">Waiting</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select>
        <button class="ghost" (click)="payCsv()">Download CSV</button>
        <span class="muted">Approved total: ৳{{ approvedTotal() }}</span>
      </div>
      <div class="tbl"><table>
        <thead><tr><th>Date</th><th>Email</th><th>Plan</th><th>Amount</th><th>TrxID</th><th>Phone</th><th>Status</th></tr></thead>
        <tbody>@for (p of shownPayments(); track p.id) {
          <tr><td>{{p.createdAt | date:'short'}}</td><td>{{p.email}}</td><td>{{p.plan}}</td><td>৳{{p.amount}}</td><td>{{p.trxId}}</td><td>{{p.phone}}</td>
            <td [class]="p.status==='approved' ? 'ok' : p.status==='rejected' ? 'err' : ''">{{p.status}}</td></tr>
        }</tbody>
      </table></div>
    }

    @if (tab()==='users') {
      <div class="bar">
        <label for="q" class="muted">Search</label><input id="q" [ngModel]="q()" (ngModelChange)="q.set($event)" placeholder="name or email">
        <label for="uf" class="muted">Show</label>
        <select id="uf" [ngModel]="uf()" (ngModelChange)="uf.set($event)"><option value="all">All</option><option value="active">Active plan</option><option value="expired">Expired</option><option value="none">No plan</option><option value="locked">Locked</option></select>
        <button class="ghost" (click)="userCsv()">Download CSV</button>
      </div>
      <p class="muted">A person appears here after they log in once.</p>
      <div class="tbl"><table>
        <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Plan ends</th><th>Last login</th><th>Actions</th></tr></thead>
        <tbody>@for (u of shownUsers(); track u.id) {
          <tr>
            <td>{{u.name || '-'}}</td><td>{{u.email}}</td>
            <td><span [class]="'st ' + u.state">{{u.state}}</span></td>
            <td>{{ u.expiresAt ? (u.expiresAt | date:'mediumDate') : '-' }}</td>
            <td>{{ u.lastLogin | date:'short' }}</td>
            <td class="acts">
              <button class="ghost sm" [disabled]="busy()" (click)="act('lock', u)">{{ armed()==='lock'+u.id ? 'Sure?' : (u.locked ? 'Unlock' : 'Lock') }}</button>
              <button class="ghost sm" [disabled]="busy()" (click)="act('add', u)">{{ armed()==='add'+u.id ? 'Sure?' : '+30 days' }}</button>
              <button class="ghost sm" [disabled]="busy() || !u.expiresAt" (click)="act('exp', u)">{{ armed()==='exp'+u.id ? 'Sure?' : 'Expire now' }}</button>
            </td>
          </tr>
        }</tbody>
      </table></div>
    }

    @if (tab()==='studio') {
      <h2>Studio file</h2>
      <div class="card">
        <p class="muted">Choose the <b>index.html</b> made by <code>node scripts/make-studio.mjs</code>. It is compressed and stored so only paying users can read it.</p>
        <input type="file" id="sf" accept=".html" (change)="upload($event)" aria-label="Studio file">
        @if (up()) { <p role="status">{{up()}}</p> }
      </div>
    }
  </main>`,
})
export class AdminComponent implements OnDestroy {
  private auth = inject(AuthService);
  tab = signal<Tab>('pay'); busy = signal(false); msg = signal(''); bad = signal(false); up = signal('');
  payments = signal<any[]>([]); usersRaw = signal<any[]>([]); subs = signal<Record<string, any>>({});
  pf = signal('all'); uf = signal('all'); q = signal(''); armed = signal('');

  pending = computed(() => this.payments().filter(p => p.status === 'pending').sort((a, b) => a.createdAt - b.createdAt));
  shownPayments = computed(() => this.payments().filter(p => this.pf() === 'all' || p.status === this.pf()).sort((a, b) => b.createdAt - a.createdAt));
  approvedTotal = computed(() => this.payments().filter(p => p.status === 'approved').reduce((n, p) => n + (p.amount || 0), 0));
  users = computed(() => this.usersRaw().map(u => {
    const s = this.subs()[u.id], exp = s?.expiresAt || 0;
    const state = u.locked ? 'locked' : !s ? 'none' : (s.status === 'active' && exp > Date.now()) ? 'active' : 'expired';
    return { ...u, expiresAt: exp, plan: s?.plan || '', state };
  }).sort((a, b) => (b.lastLogin || 0) - (a.lastLogin || 0)));
  shownUsers = computed(() => {
    const q = this.q().trim().toLowerCase();
    return this.users().filter(u => (this.uf() === 'all' || u.state === this.uf()) && (!q || (u.email + ' ' + u.name).toLowerCase().includes(q)));
  });

  private un: (() => void)[] = [
    onSnapshot(collection(this.auth.db, 'payments'), s => this.payments.set(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => this.fail('Could not read payments: ' + e.message)),
    onSnapshot(collection(this.auth.db, 'users'), s => this.usersRaw.set(s.docs.map(d => ({ id: d.id, ...d.data() }))), e => this.fail('Could not read users: ' + e.message)),
    onSnapshot(collection(this.auth.db, 'subscriptions'), s => { const m: Record<string, any> = {}; s.docs.forEach(d => (m[d.id] = d.data())); this.subs.set(m); }, e => this.fail('Could not read plans: ' + e.message)),
  ];
  ngOnDestroy() { this.un.forEach(f => f()); }
  private fail(t: string) { this.msg.set(t); this.bad.set(true); }
  private ok(t: string) { this.msg.set(t); this.bad.set(false); }

  /** first press arms the button ("Sure?"), second press does it */
  act(kind: 'lock' | 'add' | 'exp', u: any) {
    const key = kind + u.id;
    if (this.armed() !== key) { this.armed.set(key); setTimeout(() => this.armed() === key && this.armed.set(''), 4000); return; }
    this.armed.set('');
    if (kind === 'lock') this.setLock(u, !u.locked); else if (kind === 'add') this.addDays(u, 30); else this.expire(u);
  }
  private async run(f: () => Promise<void>, okText: string) {
    this.busy.set(true);
    try { await f(); this.ok(okText); } catch (e: any) { this.fail('Failed: ' + e.message); } finally { this.busy.set(false); }
  }

  private async grant(uid: string, plan: string, days: number) {
    const sref = doc(this.auth.db, 'subscriptions', uid), prev = await getDoc(sref);
    const base = Math.max(Date.now(), prev.exists() ? prev.data()['expiresAt'] || 0 : 0);
    await setDoc(sref, { status: 'active', plan, expiresAt: base + days * DAY, updatedAt: Date.now() });
  }
  approve(p: any) {
    const plan = PLANS.find(x => x.id === p.plan); if (!plan) return;
    this.run(async () => { await this.grant(p.uid, p.plan, plan.days); await updateDoc(doc(this.auth.db, 'payments', p.id), { status: 'approved', approvedAt: Date.now() }); }, 'Approved ' + p.email);
  }
  reject(p: any) { this.run(() => updateDoc(doc(this.auth.db, 'payments', p.id), { status: 'rejected' }), 'Rejected.'); }
  setLock(u: any, lock: boolean) { this.run(() => updateDoc(doc(this.auth.db, 'users', u.id), { locked: lock }), (lock ? 'Locked ' : 'Unlocked ') + u.email); }
  addDays(u: any, days: number) { this.run(() => this.grant(u.id, u.plan || 'manual', days), 'Added ' + days + ' days for ' + u.email); }
  expire(u: any) { this.run(() => updateDoc(doc(this.auth.db, 'subscriptions', u.id), { status: 'expired', expiresAt: Date.now() - 1, updatedAt: Date.now() }), 'Plan ended for ' + u.email); }

  /* ---- CSV ---- */
  private csv(name: string, head: string[], rows: any[][]) {
    const esc = (v: any) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const text = '\ufeff' + [head, ...rows].map(r => r.map(esc).join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }));
    a.download = name + '-' + new Date().toISOString().slice(0, 10) + '.csv'; document.body.appendChild(a); a.click(); a.remove();
  }
  private d = (t: number) => (t ? new Date(t).toISOString().replace('T', ' ').slice(0, 16) : '');
  payCsv() { this.csv('payments', ['Date', 'Email', 'Plan', 'Amount', 'TrxID', 'Phone', 'Status'], this.shownPayments().map(p => [this.d(p.createdAt), p.email, p.plan, p.amount, p.trxId, p.phone, p.status])); }
  userCsv() { this.csv('users', ['Name', 'Email', 'Status', 'Plan', 'Plan ends', 'Last login', 'Joined'], this.shownUsers().map(u => [u.name, u.email, u.state, u.plan, this.d(u.expiresAt), this.d(u.lastLogin), this.d(u.createdAt)])); }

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
