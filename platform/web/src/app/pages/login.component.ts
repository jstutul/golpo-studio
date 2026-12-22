import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  standalone: true, imports: [FormsModule],
  template: `
  <main class="wrap narrow">
    <h1>{{ signup() ? 'Create your account' : 'Log in' }}</h1>
    <form (ngSubmit)="go()" class="card form">
      @if (signup()) { <label for="nm">Your name</label><input id="nm" name="nm" [(ngModel)]="name" autocomplete="name"> }
      <label for="em">Email</label><input id="em" name="em" type="email" [(ngModel)]="email" required autocomplete="email">
      <label for="pw">Password</label><input id="pw" name="pw" type="password" [(ngModel)]="pass" required minlength="6" [attr.autocomplete]="signup() ? 'new-password' : 'current-password'">
      @if (err()) { <p class="err" role="alert">{{err()}}</p> }
      @if (info()) { <p class="ok">{{info()}}</p> }
      <button class="btn" [disabled]="busy()">{{ signup() ? 'Sign up' : 'Log in' }}</button>
      <button type="button" class="ghost" (click)="google()" [disabled]="busy()">Continue with Google</button>
      <p class="muted">
        @if (signup()) { Already have an account? <a href="javascript:void 0" (click)="signup.set(false)">Log in</a> }
        @else { New here? <a href="javascript:void 0" (click)="signup.set(true)">Create an account</a> · <a href="javascript:void 0" (click)="forgot()">Forgot password</a> }
      </p>
    </form>
  </main>`,
})
export class LoginComponent {
  private auth = inject(AuthService); private router = inject(Router);
  signup = signal(inject(ActivatedRoute).snapshot.queryParamMap.get('m') === 'signup');
  name = ''; email = ''; pass = ''; err = signal(''); info = signal(''); busy = signal(false);

  private nice(e: any) {
    const c = String(e?.code || '');
    if (c.includes('invalid-credential') || c.includes('wrong-password') || c.includes('user-not-found')) return 'Wrong email or password.';
    if (c.includes('email-already-in-use')) return 'This email already has an account. Log in instead.';
    if (c.includes('weak-password')) return 'Use a password with at least 6 characters.';
    if (c.includes('invalid-email')) return 'This email address does not look right.';
    if (c.includes('popup-closed')) return '';
    return 'Something went wrong. Try again.';
  }
  private async run(f: () => Promise<unknown>) {
    this.err.set(''); this.info.set(''); this.busy.set(true);
    try { await f(); await this.auth.whenReady(); this.router.navigateByUrl(this.auth.active() ? '/studio' : '/pricing'); }
    catch (e) { this.err.set(this.nice(e)); } finally { this.busy.set(false); }
  }
  go() { this.run(() => this.signup() ? this.auth.signup(this.name, this.email, this.pass) : this.auth.login(this.email, this.pass)); }
  google() { this.run(() => this.auth.google()); }
  async forgot() {
    if (!this.email) { this.err.set('Type your email first.'); return; }
    try { await this.auth.reset(this.email); this.info.set('Password reset email sent.'); this.err.set(''); } catch (e) { this.err.set(this.nice(e)); }
  }
}
