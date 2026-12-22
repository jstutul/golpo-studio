import { Injectable, computed, signal } from '@angular/core';
import { initializeApp } from 'firebase/app';
import {
  Auth, EmailAuthProvider, GoogleAuthProvider, User, reauthenticateWithCredential, updatePassword, verifyBeforeUpdateEmail, createUserWithEmailAndPassword, getAuth, onAuthStateChanged,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup, signOut, updateProfile,
} from 'firebase/auth';
import { Firestore, doc, getFirestore, onSnapshot } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { FUNCTIONS_REGION, firebaseConfig } from './firebase.config';

export interface Sub { status: string; plan: string; expiresAt: number; }

@Injectable({ providedIn: 'root' })
export class AuthService {
  private app = initializeApp(firebaseConfig);
  readonly auth: Auth = getAuth(this.app);
  private db: Firestore = getFirestore(this.app);
  private fns = getFunctions(this.app, FUNCTIONS_REGION);

  readonly ready = signal(false);
  readonly user = signal<User | null>(null);
  readonly sub = signal<Sub | null>(null);
  /** bumps when the profile changes so screens re-read the name */
  readonly rev = signal(0);
  /** true only when the server wrote an active subscription that has not expired */
  readonly active = computed(() => { const s = this.sub(); return !!s && s.status === 'active' && s.expiresAt > Date.now(); });

  private unsubSub: (() => void) | null = null;
  private first: Promise<void>;

  constructor() {
    this.first = new Promise(res => {
      onAuthStateChanged(this.auth, u => {
        this.user.set(u);
        this.unsubSub?.(); this.unsubSub = null; this.sub.set(null);
        if (!u) { this.ready.set(true); res(); return; }
        let got = false;
        this.unsubSub = onSnapshot(doc(this.db, 'subscriptions', u.uid), snap => {
          const d = snap.data();
          this.sub.set(d ? { status: d['status'], plan: d['plan'], expiresAt: d['expiresAt'] ?? 0 } : null);
          if (!got) { got = true; this.ready.set(true); res(); }
        }, () => { if (!got) { got = true; this.ready.set(true); res(); } });
      });
    });
  }
  whenReady() { return this.first; }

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

  /** asks the server to open a payment session and returns the gateway page address */
  async startPayment(plan: string): Promise<string> {
    const r: any = await httpsCallable(this.fns, 'startPayment')({ plan });
    return r.data.url as string;
  }
  /** downloads the studio page; the server refuses it unless the subscription is active */
  async fetchStudio(): Promise<string> {
    const token = await this.auth.currentUser!.getIdToken();
    const r = await fetch('/api/studio', { headers: { Authorization: 'Bearer ' + token } });
    if (r.status === 402) throw new Error('subscription');
    if (!r.ok) throw new Error('Could not load the studio (' + r.status + ')');
    return r.text();
  }
}
