import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PLANS } from '../firebase.config';

@Component({
  standalone: true, imports: [RouterLink],
  template: `
  <main class="wrap">
    <section class="hero">
      <h1>Make your own 2D cartoon videos in the browser</h1>
      <p>Characters, props, backgrounds, moving actions, Bangla voice and lip-sync, then export a video. Horror, comedy, kids stories: you build the whole thing in one place.</p>
      <p><a routerLink="/login" [queryParams]="{m:'signup'}" class="btn big">Start now</a></p>
    </section>
    <section class="grid">
      <div class="card"><h3>Build characters</h3><p>Dozens of ready characters, or change skin, clothes, hair and more.</p></div>
      <div class="card"><h3>Moving actions</h3><p>Ride a bike, kick a ball, dance, tantrik chanting. Make your own actions too.</p></div>
      <div class="card"><h3>Paste a story</h3><p>Write a story anywhere, paste it, and the scenes and characters are set up for you.</p></div>
    </section>
    <section id="plans"><h2>Plans</h2>
      <div class="grid">@for (p of plans; track p.id) { <div class="card" [class.best]="p.best"><h3>{{p.name}}</h3><p class="price">৳{{p.price}}</p><p>{{p.note}}</p></div> }</div>
      <p class="muted">Pay with bKash, Nagad, cards or net banking after you sign up.</p>
    </section>
  </main>`,
})
export class HomeComponent { plans = PLANS; }
