import { Component, ElementRef, OnInit, ViewChild, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth.service';

/* The studio page comes from the server only while the subscription is active.
   It runs inside an iframe, so its own page and styles stay separate from this app. */
@Component({
  standalone: true, imports: [RouterLink],
  styles: [':host{display:block;height:100vh;overflow:hidden}iframe{border:0;display:block;transform-origin:0 0}.msg{padding:40px;text-align:center}'],
  template: `
    @if (loading()) { <div class="loadpage full" role="status"><span class="spin big"></span><p class="brandline">Golpo Studio</p><p class="muted">Getting your studio ready...</p></div> }
    @if (msg()) { <div class="msg"><p>{{msg()}}</p><a routerLink="/pricing" class="btn">Plans</a> <a routerLink="/" class="ghost">Home</a></div> }
    <iframe #f title="Golpo Studio" allow="microphone; fullscreen" (load)="onLoad()"
      [style.visibility]="loading() || msg() ? 'hidden' : 'visible'"
      [style.width.%]="10000 / zoom" [style.height.vh]="10000 / zoom" [style.transform]="'scale(' + zoom / 100 + ')'"></iframe>`,
})
export class StudioComponent implements OnInit {
  private auth = inject(AuthService); private router = inject(Router);
  @ViewChild('f', { static: true }) f!: ElementRef<HTMLIFrameElement>;
  msg = signal(''); loading = signal(true);
  /** the studio is drawn like a browser at this zoom (set on the account page, default 80%) so the whole scene fits */
  zoom = this.auth.getZoom();
  async ngOnInit() {
    try { const html = await this.auth.fetchStudio();
       this.f.nativeElement.srcdoc = html; this.msg.set(''); }
    catch (e: any) { this.loading.set(false); this.msg.set(e.message === 'subscription' ? 'Your plan is not active. Choose a plan to continue.' : e.message); }
  }
  /** the iframe fires load once the studio page has been drawn */
  onLoad() { if (this.f.nativeElement.srcdoc) this.loading.set(false); }
}
