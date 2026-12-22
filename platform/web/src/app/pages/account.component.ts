import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  standalone: true, imports: [RouterLink, DatePipe, FormsModule],
  template: `
  <main class="wrap narrow"><h1>Your account</h1>

    <section class="card">
      <h3>Plan</h3>
      @if (auth.locked()) { <p class="err" role="alert">Your account is locked. Please contact support.</p> }
      @else if (auth.active()) { <p class="ok">{{ auth.sub()?.plan }} plan, active until {{ auth.sub()?.expiresAt | date:'mediumDate' }}.</p> }
      @else if (auth.sub()) { <p class="err">Your plan ended on {{ auth.sub()?.expiresAt | date:'mediumDate' }}.</p> }
      @else { <p>No plan yet.</p> }
      <a routerLink="/pricing" class="btn">{{ auth.active() ? 'Extend plan' : 'Choose a plan' }}</a>
    </section>

    <form class="card form" (ngSubmit)="saveName()">
      <h3>Profile</h3>
      <label for="pn">Your name</label><input id="pn" name="pn" [(ngModel)]="name" autocomplete="name">
      <p class="muted">Email: {{ auth.user()?.email }}</p>
      <button class="btn" [disabled]="busy()">Save name</button>
      @if (m1()) { <p [class]="m1Err() ? 'err' : 'ok'" role="status">{{m1()}}</p> }
    </form>

    @if (auth.hasPassword) {
      <form class="card form" (ngSubmit)="savePass()">
        <h3>Change password</h3>
        <label for="cp">Current password</label><input id="cp" name="cp" type="password" [(ngModel)]="cur" autocomplete="current-password" required>
        <label for="np">New password</label><input id="np" name="np" type="password" [(ngModel)]="next" autocomplete="new-password" minlength="6" required>
        <button class="btn" [disabled]="busy()">Change password</button>
        @if (m2()) { <p [class]="m2Err() ? 'err' : 'ok'" role="status">{{m2()}}</p> }
      </form>
      <form class="card form" (ngSubmit)="saveEmail()">
        <h3>Change email</h3>
        <label for="ne">New email</label><input id="ne" name="ne" type="email" [(ngModel)]="email" autocomplete="email" required>
        <label for="ec">Current password</label><input id="ec" name="ec" type="password" [(ngModel)]="cur2" autocomplete="current-password" required>
        <button class="btn" [disabled]="busy()">Send confirmation</button>
        <p class="muted">We email a link to the new address. Your email changes after you open it.</p>
        @if (m3()) { <p [class]="m3Err() ? 'err' : 'ok'" role="status">{{m3()}}</p> }
      </form>
    } @else { <p class="muted">You signed in with Google, so your name, email and password are managed in your Google account.</p> }

    <section class="card form">
      <h3>Studio size</h3>
      <p class="muted">Make the studio smaller if you cannot see the whole scene. 80% is the default.</p>
      <label for="zm">Size</label>
      <select id="zm" name="zm" [ngModel]="zoom" (ngModelChange)="setZoom($event)"><option [ngValue]="60">60%</option><option [ngValue]="70">70%</option><option [ngValue]="80">80% (default)</option><option [ngValue]="90">90%</option><option [ngValue]="100">100%</option></select>
    </section>

    <form class="card form" (ngSubmit)="saveKey()">
      <h3>Your Claude API key (for "Write with Claude")</h3>
      <p class="muted">Optional. Each person uses their own key from console.anthropic.com. It is kept only in this browser and is removed when you log out. Without a key you can still paste stories written in any other AI.</p>
      <label for="ak">API key</label><input id="ak" name="ak" type="password" [(ngModel)]="key" autocomplete="off" placeholder="sk-ant-...">
      <button class="btn">Save key</button>
      @if (m4()) { <p class="ok" role="status">{{m4()}}</p> }
    </form>
  </main>`,
})
export class AccountComponent {
  auth = inject(AuthService);
  name = this.auth.user()?.displayName || ''; cur = ''; next = ''; email = ''; cur2 = ''; key = this.auth.getApiKey();
  zoom = this.auth.getZoom(); setZoom(z: number) { this.zoom = z; this.auth.setZoom(z); }
  busy = signal(false); m1 = signal(''); m2 = signal(''); m3 = signal(''); m4 = signal('');
  m1Err = signal(false); m2Err = signal(false); m3Err = signal(false);

  private nice(e: any) {
    const c = String(e?.code || '');
    if (c.includes('invalid-credential') || c.includes('wrong-password')) return 'The current password is wrong.';
    if (c.includes('weak-password')) return 'Use a password with at least 6 characters.';
    if (c.includes('email-already-in-use')) return 'That email already has an account.';
    if (c.includes('invalid-email')) return 'This email address does not look right.';
    if (c.includes('too-many-requests')) return 'Too many tries. Wait a few minutes.';
    if (c.includes('requires-recent-login')) return 'Log out, log in again, then retry.';
    return 'Something went wrong. Try again.';
  }
  private async run(set: (t: string, err: boolean) => void, f: () => Promise<string>) {
    this.busy.set(true); set('', false);
    try { set(await f(), false); } catch (e) { set(this.nice(e), true); } finally { this.busy.set(false); }
  }
  saveName() { this.run((t, e) => { this.m1.set(t); this.m1Err.set(e); }, async () => { await this.auth.updateName(this.name); return 'Saved.'; }); }
  savePass() { this.run((t, e) => { this.m2.set(t); this.m2Err.set(e); }, async () => { await this.auth.changePassword(this.cur, this.next); this.cur = this.next = ''; return 'Password changed.'; }); }
  saveEmail() { this.run((t, e) => { this.m3.set(t); this.m3Err.set(e); }, async () => { await this.auth.changeEmail(this.cur2, this.email); this.cur2 = ''; return 'Check the new email inbox and open the link.'; }); }
  saveKey() { this.auth.setApiKey(this.key); this.m4.set(this.key.trim() ? 'Key saved in this browser.' : 'Key removed.'); }
}
