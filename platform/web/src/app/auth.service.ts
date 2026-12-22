import { Injectable, computed, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  Auth, EmailAuthProvider, GoogleAuthProvider, User, reauthenticateWithCredential, updatePassword, verifyBeforeUpdateEmail, createUserWithEmailAndPassword, getAuth, onAuthStateChanged,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile,
} from 'firebase/auth';
import { Firestore, doc, getDoc, getFirestore, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { firebaseConfig } from './firebase.config';

export interface Sub { status: string; plan: string; expiresAt: number; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private app = initializeApp(firebaseConfig);
  readonly auth: Auth = getAuth(this.app);
  readonly db: Firestore = getFirestore(this.app);

  readonly ready = signal(false);
  readonly user = signal<User | null>(null);
  readonly sub = signal<Sub | null>(null);
  /** bumps when the profile changes so screens re-read the name */
  readonly rev = signal(0);
  readonly isAdmin = signal(false);
  /** an admin has locked this account */
  readonly locked = signal(false);
  /** true only when the server wrote an active subscription that has not expired */
  readonly active = computed(() => { const s = this.sub(); return !this.locked() && !!s && s.status === 'active' && s.expiresAt > Date.now(); });

  private unsubSub: (() => void) | null = null;
  private unsubUser: (() => void) | null = null;
  /** the very first "ready" promise settles together with the first sign-in check (so a page reload waits correctly) */
  private initRes!: (p: Promise<void>) => void;
  private first: Promise<void> = new Promise<void>(r => (this.initRes = r));

  constructor() {
    onAuthStateChanged(this.auth, u => {
      /* every sign-in or sign-out starts a new "ready" promise that settles when plan, lock and admin flag are known */
      let done!: () => void; const p = new Promise<void>(r => (done = r)); this.first = p; this.initRes(p);
      this.ready.set(false); this.user.set(u);
      this.unsubSub?.(); this.unsubSub = null; this.unsubUser?.(); this.unsubUser = null;
      this.sub.set(null); this.isAdmin.set(false); this.locked.set(false);
      if (!u) { this.ready.set(true); done(); return; }
      const adminP = getDoc(doc(this.db, 'admins', u.uid)).then(d => this.isAdmin.set(d.exists())).catch(() => {});
      this.touchUser(u);
      let n = 0; const fin = () => { if (++n === 2) adminP.then(() => { this.ready.set(true); done(); }); };
      let g1 = false, g2 = false;
      this.unsubSub = onSnapshot(doc(this.db, 'subscriptions', u.uid), snap => {
        const d = snap.data();
        this.sub.set(d ? { status: d['status'], plan: d['plan'], expiresAt: d['expiresAt'] ?? 0 } : null); if (!g1) { g1 = true; fin(); }
      }, () => { if (!g1) { g1 = true; fin(); } });
      this.unsubUser = onSnapshot(doc(this.db, 'users', u.uid), snap => {
        this.locked.set(snap.data()?.['locked'] === true); if (!g2) { g2 = true; fin(); }
      }, () => { if (!g2) { g2 = true; fin(); } });
    });
  }
  async whenReady() { let p; do { p = this.first; await p; } while (p !== this.first); }

  /** keeps one small document per person (name, email, last visit) so the admin can see the user list */
  private async touchUser(u: User) {
    try {
      const ref = doc(this.db, 'users', u.uid), snap = await getDoc(ref);
      const base = { email: u.email || '', name: u.displayName || '', lastLogin: Date.now() };
      if (snap.exists()) await updateDoc(ref, base); else await setDoc(ref, { ...base, createdAt: Date.now() });
    } catch { /* not important */ }
  }

  async signup(name: string, email: string, pass: string) {
    const c = await createUserWithEmailAndPassword(this.auth, email, pass);
    if (name) await updateProfile(c.user, { displayName: name });
  }
  login(email: string, pass: string) { return signInWithEmailAndPassword(this.auth, email, pass); }
  google() { return signInWithPopup(this.auth, new GoogleAuthProvider()); }
  reset(email: string) { return sendPasswordResetEmail(this.auth, email); }
  async logout() { this.setApiKey(''); return signOut(this.auth); }   // a shared computer must not keep the last person's key

  /* ---- profile ---- */
  get hasPassword() { return !!this.auth.currentUser?.providerData.some(p => p.providerId === 'password'); }
  async updateName(name: string) { await updateProfile(this.auth.currentUser!, { displayName: name.trim() }); this.user.set(this.auth.currentUser); this.rev.update(n => n + 1); }
  private async reauth(current: string) {
    const u = this.auth.currentUser!; await reauthenticateWithCredential(u, EmailAuthProvider.credential(u.email!, current));
  }
  async changePassword(current: string, next: string) { await this.reauth(current); await updatePassword(this.auth.currentUser!, next); }
  async changeEmail(current: string, email: string) { await this.reauth(current); await verifyBeforeUpdateEmail(this.auth.currentUser!, email.trim()); }

  /* The studio's "Write with Claude" uses the person's own Anthropic key. It lives only in this browser (same place the studio reads it), never on our server. */
  getApiKey(): string { try { return localStorage.getItem('golpo_api_key') || ''; } catch { return ''; } }
  setApiKey(k: string) { try { k.trim() ? localStorage.setItem('golpo_api_key', k.trim()) : localStorage.removeItem('golpo_api_key'); } catch { /* ignore */ } }

  getZoom(): number { try { const z = +(localStorage.getItem('golpo_zoom') || 80); return z >= 50 && z <= 120 ? z : 80; } catch { return 80; } }
  setZoom(z: number) { try { localStorage.setItem('golpo_zoom', String(z)); } catch { /* ignore */ } }

  /** The studio page is stored in Firestore in compressed parts. The rules hand them out only while the plan is active. */
  async fetchStudio(): Promise<string> {
    let meta;
    try { meta = await getDoc(doc(this.db, 'studio', 'meta')); } catch { throw new Error('subscription'); }
    if (!meta.exists()) throw new Error('The studio has not been uploaded yet. Please try again later.');
    const n = meta.data()['parts'] as number; let b64 = '';
    for (let i = 0; i < n; i++) b64 += (await getDoc(doc(this.db, 'studio', 'p' + i))).data()!['d'];
    const bin = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
    const text = await new Response(new Blob([bin]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
    return text;
  }
}
