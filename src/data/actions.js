/* ================================================================
   BACTS  (poses that move; they appear in "Pose from here on" for every character)
   ----------------------------------------------------------------
   You can make your own with the "Action maker" button in the app, or write one here.
   Copy the JSON from the Action maker ("Copy code") and paste it inside BACTS_ADD( ... ) at the bottom.
   See the top of js/02c-actions.js for what every number means.
   ================================================================ */

/* helpers for code actions: say where hands and feet should be (character space: x forward, y up is negative)
   and get the joint angles back */
const _R2D = 180 / Math.PI;
function actSolve(o) {
  const bx = o.x || 0, by = o.y || 0, lean = o.lean || 0, L = lean / _R2D;
  const sh = [bx + 86 * Math.sin(L), by - 108 - 86 * Math.cos(L)];
  const arm = tg => { if (!tg) return null; const e = ik2(sh[0], sh[1], tg[0], tg[1], 44, 42, 1), u = Math.atan2(e[0] - sh[0], e[1] - sh[1]), v = Math.atan2(tg[0] - e[0], tg[1] - e[1]); return [u * _R2D, (v - u) * _R2D]; };
  const leg = tg => { if (!tg) return null; const hx = bx, hy = by - 108, k = ik2(hx, hy, tg[0] - 10, tg[1] + 2, 54, 54, -1), th = Math.atan2(k[0] - hx, k[1] - hy), s = Math.atan2(tg[0] - 10 - k[0], tg[1] + 2 - k[1]); return [th * _R2D, (th - s) * _R2D]; };
  const out = { x: bx, y: by, lean }, an = arm(o.handN), fn = arm(o.handF), tn = leg(o.footN), tf = leg(o.footF);
  if (an) { out.an = an[0]; out.ak = an[1]; } if (fn) { out.fn = fn[0]; out.fk = fn[1]; }
  if (tn) { out.tn = tn[0]; out.kn = tn[1]; } if (tf) { out.tf = tf[0]; out.kf = tf[1]; }
  return out;
}

BACTS_ADD(
  { id: 'cycle', grp: 'Move', name: 'Ride a bicycle', dur: 2 * Math.PI / 7, loop: true,
    props: [{ key: 'bicycle', x: 10, y: 0, layer: 'back' }],
    fn(t) {
      const a = t * 7, pn = [10 + 8 + Math.cos(a) * 20, -36 + Math.sin(a) * 20], pf = [10 + 8 + Math.cos(a + Math.PI) * 20, -36 + Math.sin(a + Math.PI) * 20];
      return actSolve({ x: -10, y: 8, lean: 28, handN: [10 + 52, -96], handF: [10 + 50, -96], footN: [pn[0] + 6, pn[1] - 2], footF: [pf[0] + 6, pf[1] - 2] });
    } },
  { id: 'moto', grp: 'Move', name: 'Ride a motorbike', dur: 2 * Math.PI / 14, loop: true,
    props: [{ key: 'motorbike', x: 0, y: 0, layer: 'back' }],
    fn() { return actSolve({ x: -20, y: 6, lean: 14, handN: [66, -110], handF: [64, -112], footN: [20, -44], footF: [14, -46] }); } },
  { id: 'kick', grp: 'Sports', name: 'Kick a football', dur: 1.6, loop: false,
    props: [{ key: 'football', x: 72, y: 0, layer: 'front', mv: { t0: .55, t1: 1.6, x2: 520, y2: 0, arc: 150, spin: 4 } }],
    keys: [
      { t: 0, an: 10, ak: 15, fn: 10, fk: 15, tn: 0, kn: 0, tf: 0, kf: 0, lean: 0 },
      { t: .3, an: 40, ak: 20, fn: -35, fk: 30, tn: -35, kn: 70, tf: 5, kf: 5, lean: -4 },
      { t: .5, an: 55, ak: 20, fn: -45, fk: 30, tn: 52, kn: 12, tf: 4, kf: 4, lean: 6 },
      { t: .7, an: 50, ak: 25, fn: -30, fk: 30, tn: 72, kn: 0, tf: 3, kf: 3, lean: 10 },
      { t: 1.2, an: 15, ak: 15, fn: 10, fk: 15, tn: 5, kn: 5, tf: 0, kf: 0, lean: 0 }
    ] },
  { id: 'umbrella', grp: 'Everyday', name: 'Walk holding an umbrella', dur: .8, loop: true,
    props: [{ key: 'umbrella', attach: 'hn', x: 0, y: 4, rot: -12, layer: 'front' }],
    fn(t) {
      const s = Math.sin(t / .8 * 2 * Math.PI), c = Math.cos(t / .8 * 2 * Math.PI);
      return { an: 65, ak: 35, fn: 5 - s * 28, fk: 20, tn: s * 28, kn: Math.max(0, -c) * 38, tf: -s * 28, kf: Math.max(0, c) * 38, y: -Math.abs(c) * 3, lean: 2 };
    } },
  { id: 'bagwalk', grp: 'Everyday', name: 'Walk carrying a bag', dur: .8, loop: true,
    props: [{ key: 'bag', attach: 'hn', x: 12, y: 52, s: .55, layer: 'front' }],
    fn(t) {
      const s = Math.sin(t / .8 * 2 * Math.PI), c = Math.cos(t / .8 * 2 * Math.PI);
      return { an: 6, ak: 8, fn: -s * 30, fk: 20, tn: s * 28, kn: Math.max(0, -c) * 38, tf: -s * 28, kf: Math.max(0, c) * 38, y: -Math.abs(c) * 3 };
    } },
  { id: 'phone', grp: 'Everyday', name: 'Talk on the phone', dur: 2, loop: true,
    props: [{ key: 'phone', attach: 'hn', x: -6, y: 42, rot: -10, s: .8, layer: 'front' }],
    keys: [
      { t: 0, an: 130, ak: 80, fn: 8, fk: 10, lean: 0, y: 0 },
      { t: 1, an: 128, ak: 84, fn: 18, fk: 30, lean: 1, y: -1 }
    ] },
  { id: 'tea', grp: 'Everyday', name: 'Drink tea', dur: 3, loop: true,
    props: [{ key: 'tea', attach: 'hn', x: 4, y: 4, s: .8, layer: 'front' }],
    keys: [
      { t: 0, an: 40, ak: 70, fn: 8, fk: 10 },
      { t: .9, an: 105, ak: 115, fn: 8, fk: 10, lean: 3 },
      { t: 1.8, an: 105, ak: 115, fn: 8, fk: 10, lean: 3 },
      { t: 2.6, an: 40, ak: 70, fn: 8, fk: 10 }
    ] },
  { id: 'dance', grp: 'Fun', name: 'Dance', dur: .8, loop: true,
    keys: [
      { t: 0, an: 160, ak: 20, fn: 40, fk: 90, tn: 12, kn: 25, tf: -12, kf: 5, lean: -4, y: 0 },
      { t: .2, an: 150, ak: 10, fn: 60, fk: 80, tn: 0, kn: 0, tf: 0, kf: 0, lean: 0, y: -10 },
      { t: .4, an: 40, ak: 90, fn: 160, fk: 20, tn: -12, kn: 5, tf: 12, kf: 25, lean: 4, y: 0 },
      { t: .6, an: 60, ak: 80, fn: 150, fk: 10, tn: 0, kn: 0, tf: 0, kf: 0, lean: 0, y: -10 }
    ] }
);

/* ---- more side-view actions ---- */
(function () {
  const sin = x => Math.sin(x * Math.PI * 2), cos = x => Math.cos(x * Math.PI * 2);
  BACTS_ADD(
    { id: 'run', name: 'Run', grp: 'Move', dur: .5, loop: true,
      fn(t) { const u = t / .5, s = sin(u), c = cos(u); return { an: 20 - s * 65, ak: 95, fn: 20 + s * 65, fk: 95, tn: s * 55, kn: 15 + Math.max(0, -c) * 80, tf: -s * 55, kf: 15 + Math.max(0, c) * 80, lean: 14, y: -Math.abs(c) * 10 }; } },
    { id: 'jump', name: 'Jump', grp: 'Move', dur: 1.1, loop: false, keys: (function () {
      const k = (t, o) => Object.assign({ t, an: 10, ak: 10, fn: 10, fk: 10, tn: 0, kn: 0, tf: 0, kf: 0, lean: 0, y: 0 }, o);
      return [k(0), k(.28, { an: -35, ak: 15, fn: -35, fk: 15, tn: 60, kn: 110, tf: 60, kf: 110, lean: 16, y: 40 }),
        k(.5, { an: 165, ak: 10, fn: 165, fk: 10, tn: 5, kn: 5, tf: 5, kf: 5, lean: -4, y: -85 }),
        k(.72, { an: 150, ak: 10, fn: 150, fk: 10, tn: 25, kn: 45, tf: 25, kf: 45, y: -70 }),
        k(.92, { an: 20, ak: 20, fn: 20, fk: 20, tn: 55, kn: 105, tf: 55, kf: 105, lean: 10, y: 38 }), k(1.1)]; })() },
    { id: 'crouch', name: 'Crouch and hide', grp: 'Move', dur: 2, loop: true,
      fn(t) { const b = Math.sin(t / 2 * 6.283) * 1.5; return actSolve({ y: 62 + b, lean: 22, handN: [44, -78], handF: [36, -80], footN: [16, 0], footF: [8, 0] }); } },
    { id: 'sitchair', name: 'Sit on a chair', grp: 'Everyday', dur: 3, loop: true,
      props: [{ key: 'chair', x: 0, y: 0, layer: 'back' }],
      fn(t) { const b = Math.sin(t / 3 * 6.283) * 1; return actSolve({ x: -10, y: 38 + b, lean: 3, handN: [32, -86], handF: [24, -88], footN: [52, 0], footF: [60, 0] }); } },
    { id: 'punch', name: 'Punch', grp: 'Fun', dur: .9, loop: true, keys: [
      { t: 0, an: 70, ak: 105, fn: 55, fk: 110, tn: 18, kn: 15, tf: -18, kf: 15, lean: 4, y: 4 },
      { t: .25, an: 100, ak: 5, fn: 55, fk: 110, tn: 22, kn: 12, tf: -22, kf: 18, lean: 16, y: 4 },
      { t: .4, an: 100, ak: 5, fn: 55, fk: 110, tn: 22, kn: 12, tf: -22, kf: 18, lean: 16, y: 4 },
      { t: .75, an: 70, ak: 105, fn: 55, fk: 110, tn: 18, kn: 15, tf: -18, kf: 15, lean: 4, y: 4 }] },
    { id: 'push', name: 'Push', grp: 'Move', dur: 1, loop: true, keys: [
      { t: 0, an: 95, ak: 8, fn: 90, fk: 8, tn: 38, kn: 10, tf: -30, kf: 35, lean: 28, y: 2 },
      { t: .5, an: 92, ak: 4, fn: 88, fk: 4, tn: -28, kn: 35, tf: 38, kf: 10, lean: 30, y: 2 }] },
    { id: 'throw', name: 'Throw a ball', grp: 'Sports', dur: 1.5, loop: false,
      props: [{ key: 'ball', attach: 'hn', x: 0, y: 14, s: .8, layer: 'front', until: .49 },
        { key: 'ball', x: 84, y: -222, s: .8, layer: 'front', from: .5, mv: { t0: .5, t1: 1.5, x2: 560, y2: -40, arc: 70, spin: 3 } }],
      keys: [
        { t: 0, an: 40, ak: 80, fn: 10, fk: 10, tn: 8, kn: 5, tf: -8, kf: 5, lean: 0 },
        { t: .3, an: -45, ak: 50, fn: 70, fk: 20, tn: -12, kn: 20, tf: 25, kf: 8, lean: -10 },
        { t: .5, an: 120, ak: 10, fn: 20, fk: 20, tn: 22, kn: 12, tf: -15, kf: 15, lean: 14 },
        { t: .8, an: 100, ak: 8, fn: 10, fk: 20, tn: 25, kn: 8, tf: -12, kf: 10, lean: 16 },
        { t: 1.3, an: 15, ak: 15, fn: 10, fk: 15, tn: 5, kn: 5, tf: 0, kf: 0, lean: 0 }] },
    { id: 'eat', name: 'Eat a mango', grp: 'Everyday', dur: 2.4, loop: true,
      props: [{ key: 'mango', attach: 'hn', x: -2, y: 26, s: .7, layer: 'front' }], keys: [
        { t: 0, an: 40, ak: 70, fn: 8, fk: 10 }, { t: .7, an: 112, ak: 108, fn: 8, fk: 10, lean: 3 },
        { t: 1.1, an: 106, ak: 110, fn: 8, fk: 10, lean: 3 }, { t: 1.5, an: 112, ak: 108, fn: 8, fk: 10, lean: 3 }, { t: 2.1, an: 40, ak: 70, fn: 8, fk: 10 }] },
    { id: 'readbook', name: 'Read a book', grp: 'Everyday', dur: 3, loop: true,
      props: [{ key: 'book', attach: 'hn', x: 18, y: 30, rot: -14, s: .75, layer: 'front' }], keys: [
        { t: 0, an: 40, ak: 72, fn: 36, fk: 78, lean: 4 }, { t: 1.5, an: 42, ak: 70, fn: 38, fk: 76, lean: 6 }] }
  );
})();

/* ---- front-view actions (the character faces the viewer). Here the arm numbers mean "raise out to the side",
   and the leg knee number means "lift the foot". Set  view: 'front'  ---- */
(function () {
  const sin = x => Math.sin(x * Math.PI * 2);
  BACTS_ADD(
    { id: 'stand_f', name: 'Stand, facing us (front)', grp: 'Front view', view: 'front', dur: 2, loop: true,
      fn(t) { return { an: 6, ak: 8, fn: 6, fk: 8, y: sin(t / 2) * -1.5 }; } },
    { id: 'stand_s', name: 'Stand, side view (left/right)', grp: 'Side view', dur: 2, loop: true,
      fn(t) { return { an: 4, ak: 10, fn: 8, fk: 12, y: sin(t / 2) * -1.5 }; } },
    { id: 'dance_f', name: 'Dance (front)', grp: 'Front view', view: 'front', dur: 1, loop: true,
      fn(t) { const s = sin(t); return { an: 95 + s * 70, ak: 10, fn: 95 - s * 70, fk: 10, tn: 4, kn: Math.max(0, s) * 55, tf: 4, kf: Math.max(0, -s) * 55, lean: s * 5, y: -Math.abs(s) * 10 }; } },
    { id: 'jump_f', name: 'Jump for joy (front)', grp: 'Front view', view: 'front', dur: .7, loop: true,
      fn(t) { const s = Math.abs(sin(t / 1.4)); return { an: 150 + s * 20, ak: 10, fn: 150 + s * 20, fk: 10, tn: 2, kn: s * 70, tf: 2, kf: s * 70, y: -s * 55 }; } },
    { id: 'clap_f', name: 'Clap (front)', grp: 'Front view', view: 'front', dur: .6, loop: true, keys: [
      { t: 0, an: 20, ak: -110, fn: 20, fk: -110 }, { t: .3, an: 50, ak: -60, fn: 50, fk: -60 }] },
    { id: 'cheer_f', name: 'Cheer (front)', grp: 'Front view', view: 'front', dur: .8, loop: true,
      fn(t) { const s = sin(t / .8); return { an: 160 + s * 14, ak: 12, fn: 160 - s * 14, fk: 12, tn: 5, kn: 0, tf: 5, kf: 0, y: -Math.abs(s) * 7 }; } },
    { id: 'march_f', name: 'March in place (front)', grp: 'Front view', view: 'front', dur: .8, loop: true,
      fn(t) { const s = sin(t / .8); return { an: 25 + s * 15, ak: -20, fn: 25 - s * 15, fk: -20, tn: 2, kn: Math.max(0, s) * 60, tf: 2, kf: Math.max(0, -s) * 60, y: -Math.abs(s) * 4 }; } }
  );
})();

/* ---- two characters together ("pairs"). The first character faces right, the second faces left.
   gap = how far apart they stand. a / b = the action each one plays (can be the same). ---- */
BPAIRS.push(
  { id: 'handshake', name: 'Shake hands', gap: 132, a: 'handshake', b: 'handshake' },
  { id: 'highfive', name: 'High five', gap: 120, a: 'highfive', b: 'highfive' },
  { id: 'holdhands', name: 'Walk holding hands', gap: 66, a: 'hold_a', b: 'hold_b', same: true, travel: 320, secs: 3 }
);
(function () {
  const sin = x => Math.sin(x * Math.PI * 2), cos = x => Math.cos(x * Math.PI * 2);
  BACTS_ADD(
    { id: 'handshake', name: 'Shake hands', pair: true, dur: 1, loop: true, fn(t) { return actSolve({ lean: 4, handN: [66, -128 + sin(t * 2) * 7], handF: [-8, -100], footN: [14, 0], footF: [-4, 0] }); } },
    { id: 'highfive', name: 'High five', pair: true, dur: 1.4, loop: true, fn(t) { const u = t / 1.4, up = u < .5 ? 0 : 1, hit = Math.exp(-Math.pow((u - .62) * 14, 2)); return actSolve({ lean: 2, handN: [54 + hit * 8, -245 + (up ? 0 : 60) * (1 - Math.min(1, u * 4))], handF: [-6, -98], footN: [14, 0], footF: [-6, 0] }); } },
    { id: 'hold_a', name: 'Hold hands (first)', pair: true, dur: .9, loop: true, fn(t) { const s = sin(t / .9), c = cos(t / .9); return { ...actSolve({ handN: [46, -104] }), fn: -s * 30, fk: 20, tn: s * 26, kn: Math.max(0, -c) * 36, tf: -s * 26, kf: Math.max(0, c) * 36, y: -Math.abs(c) * 3 }; } },
    { id: 'hold_b', name: 'Hold hands (second)', pair: true, dur: .9, loop: true, fn(t) { const s = sin(t / .9), c = cos(t / .9); return { ...actSolve({ handF: [-18, -104] }), an: -s * 30, ak: 20, tn: s * 26, kn: Math.max(0, -c) * 36, tf: -s * 26, kf: Math.max(0, c) * 36, y: -Math.abs(c) * 3 }; } }
  );
})();

/* ---- horror & held-item actions ---- */
(function () {
  const TAU = Math.PI * 2, sin = x => Math.sin(x * TAU), cos = x => Math.cos(x * TAU);
  const walk = (t, d, amp) => { const s = sin(t / d), c = cos(t / d); return { tn: s * amp, kn: Math.max(0, -c) * amp * 1.3, tf: -s * amp, kf: Math.max(0, c) * amp * 1.3 }; };
  BACTS_ADD(
    { id: 'torchwalk', name: 'Walk with a torch', grp: 'Horror', dur: .9, loop: true,
      props: [{ key: 'torch', attach: 'hn', x: 6, y: 0, rot: 78, s: .8, layer: 'front' }],
      fn(t) { return { an: 82, ak: 14, fn: 5 - sin(t / .9) * 24, fk: 18, ...walk(t, .9, 22), y: -Math.abs(cos(t / .9)) * 2, lean: 4 }; } },
    { id: 'lanternwalk', name: 'Walk with a lantern', grp: 'Horror', dur: 1, loop: true,
      props: [{ key: 'lantern', attach: 'hn', x: 10, y: 74, s: .7, layer: 'front' }],
      fn(t) { return { an: 22, ak: 30, fn: 5 - sin(t) * 22, fk: 18, ...walk(t, 1, 20), y: -Math.abs(cos(t)) * 2, lean: 6 }; } },
    { id: 'lathiwalk', name: 'Walk with a lathi', grp: 'Horror', dur: 1, loop: true,
      props: [{ key: 'lathi', attach: 'hn', x: 12, y: 0, rot: 14, s: .7, layer: 'front' }],
      fn(t) { return { an: 30, ak: 28, fn: 5 - sin(t) * 22, fk: 18, ...walk(t, 1, 22), y: -Math.abs(cos(t)) * 2, lean: 2 }; } },
    { id: 'scared', name: 'Shake with fear', grp: 'Horror', dur: .5, loop: true,
      fn(t) { const j = sin(t / .125) * 1.6; return { an: 118 + j * 2, ak: 128, fn: 112 - j * 2, fk: 132, tn: 16, kn: 22 + Math.abs(j) * 4, tf: -10, kf: 24, lean: -9 + j, x: j * 1.5, y: 6 }; } },
    { id: 'creep', name: 'Tip-toe sneak', grp: 'Horror', dur: 1.3, loop: true,
      fn(t) { const s = sin(t / 1.3), c = cos(t / 1.3); return { an: 36 + s * 6, ak: 60, fn: 20 - s * 6, fk: 60, tn: s * 16, kn: Math.max(0, -c) * 40, tf: -s * 16, kf: Math.max(0, c) * 40, lean: 12, y: 5 }; } },
    { id: 'floatghost', name: 'Bhoot floating (arms out)', grp: 'Horror', dur: 2.4, loop: true,
      fn(t) { const b = sin(t / 2.4); return { an: 88 + b * 4, ak: 2, fn: 84 - b * 4, fk: 2, tn: 5, kn: 4, tf: 3, kf: 3, lean: 10, y: -34 + b * 8 }; } },
    { id: 'jinnpower', name: 'Jinn power (hover, arms out)', grp: 'Horror', dur: 2.2, loop: true,
      fn(t) { const b = sin(t / 2.2), p = sin(t / .55); return { an: 94 + p * 5, ak: 4, fn: 88 - p * 5, fk: 4, tn: 4, kn: 2, tf: -4, kf: 2, lean: -7, y: -46 + b * 10 }; } },
    { id: 'tantrik', name: 'Tantrik chanting (skull in hand)', grp: 'Horror', dur: 2.4, loop: true,
      props: [{ key: 'skull', attach: 'hn', x: 8, y: 6, s: .55, layer: 'front' }],
      fn(t) { const b = sin(t / 2.4), q = sin(t / 1.2); return { an: 118 + b * 10, ak: 52, fn: 140 - b * 12, fk: 25 + q * 10, tn: 14, kn: 16, tf: -12, kf: 18, lean: -4 + q * 4, y: 4 }; } },
    { id: 'pointscary', name: 'Point and shout', grp: 'Horror', dur: 1.2, loop: true,
      fn(t) { const p = Math.max(0, sin(t / 1.2 + .1)); return { an: 98 + p * 6, ak: 4, fn: 14, fk: 24, tn: 10, kn: 6, tf: -10, kf: 6, lean: 8 + p * 4, x: p * 2 }; } }
  );
})();

/* ---- more front view, back view (seen from behind) and pair actions ---- */
(function () {
  const TAU = Math.PI * 2, sin = x => Math.sin(x * TAU), cos = x => Math.cos(x * TAU);
  BACTS_ADD(
    { id: 'jinn_f', name: 'Jinn power, arms up (front)', grp: 'Front view', view: 'front', dur: 2.2, loop: true,
      fn(t) { const b = sin(t / 2.2), p = sin(t / .55); return { an: 150 + p * 8, ak: 6, fn: 150 - p * 8, fk: 6, tn: 3, kn: 0, tf: 3, kf: 0, y: -46 + b * 10 }; } },
    { id: 'scream_f', name: 'Scream in fear (front)', grp: 'Front view', view: 'front', dur: .5, loop: true,
      fn(t) { const j = sin(t / .125); return { an: 110, ak: -128 + j * 4, fn: 110, fk: -128 - j * 4, tn: 6, kn: 20 + Math.abs(j) * 6, tf: 6, kf: 20, x: j * 2, y: 4 }; } },
    { id: 'bhoot_f', name: 'Bhoot coming (front)', grp: 'Front view', view: 'front', dur: 2.4, loop: true,
      fn(t) { const b = sin(t / 2.4); return { an: 60 + b * 6, ak: 0, fn: 60 - b * 6, fk: 0, tn: 2, kn: 0, tf: 2, kf: 0, lean: b * 3, y: -30 + b * 8 }; } },
    { id: 'tantrik_f', name: 'Tantrik chanting (front, skull up)', grp: 'Front view', view: 'front', dur: 2.4, loop: true,
      props: [{ key: 'skull', attach: 'hn', x: 0, y: 4, s: .55, layer: 'front' }],
      fn(t) { const b = sin(t / 2.4), q = sin(t / 1.2); return { an: 150 + b * 8, ak: 10, fn: 70 - b * 10, fk: 25 + q * 10, tn: 10, kn: 8, tf: 10, kf: 8, lean: q * 3, y: 2 }; } },
    { id: 'knees_f', name: 'Trembling knees (front)', grp: 'Front view', view: 'front', dur: .4, loop: true,
      fn(t) { const j = sin(t / .1); return { an: 20, ak: 90, fn: 20, fk: 90, tn: -6, kn: 28 + j * 8, tf: -6, kf: 28 - j * 8, x: j * 2, y: 6 }; } },

    { id: 'walkaway_b', name: 'Walk away from us (back)', grp: 'Back view', view: 'back', dur: .9, loop: true,
      fn(t) { const s = sin(t / .9), c = cos(t / .9); return { an: 8 + s * 16, ak: 8, fn: 8 - s * 16, fk: 8, tn: 4, kn: Math.max(0, s) * 45, tf: 4, kf: Math.max(0, -s) * 45, y: -Math.abs(c) * 3 }; } },
    { id: 'stand_b', name: 'Stand, back to us', grp: 'Back view', view: 'back', dur: 2, loop: true,
      fn(t) { return { an: 6, ak: 8, fn: 6, fk: 8, y: sin(t / 2) * -1.5 }; } },
    { id: 'torch_b', name: 'Walk away with a torch (back)', grp: 'Back view', view: 'back', dur: .9, loop: true,
      props: [{ key: 'torch', attach: 'hn', x: 0, y: 0, rot: 0, s: .8, layer: 'front' }],
      fn(t) { const s = sin(t / .9), c = cos(t / .9); return { an: 80, ak: 20, fn: 8 - s * 16, fk: 8, tn: 4, kn: Math.max(0, s) * 45, tf: 4, kf: Math.max(0, -s) * 45, y: -Math.abs(c) * 3 }; } },
    { id: 'jinn_b', name: 'Raise arms, facing away (back)', grp: 'Back view', view: 'back', dur: 2.2, loop: true,
      fn(t) { const b = sin(t / 2.2); return { an: 140 + b * 10, ak: 6, fn: 140 - b * 10, fk: 6, y: -20 + b * 6 }; } },
    { id: 'scared_b', name: 'Cower, facing away (back)', grp: 'Back view', view: 'back', dur: .5, loop: true,
      fn(t) { const j = sin(t / .125); return { an: 112, ak: -126, fn: 112, fk: -126, tn: 6, kn: 20, tf: 6, kf: 20, x: j * 2, y: 5 }; } },

    /* pair-only side-view actions */
    { id: 'stagger', name: 'Stagger back', pair: true, dur: 1, loop: true,
      fn(t) { const s = sin(t); return { an: 60 + s * 12, ak: 20, fn: 40 - s * 12, fk: 20, tn: 14, kn: 20, tf: -12, kf: 14, lean: -14 + s * 3, x: -6 }; } },
    { id: 'hug', name: 'Hug', pair: true, dur: 2, loop: true,
      fn(t) { const s = sin(t / 2); return { an: 78, ak: 42, fn: 70, fk: 42, tn: 6, kn: 4, tf: -4, kf: 4, lean: 6 + s * 2 }; } },
    { id: 'lathiswing', name: 'Swing a lathi', pair: true, dur: 1, loop: true,
      props: [{ key: 'lathi', attach: 'hn', x: 6, y: 0, rot: 16, s: .75, layer: 'front' }],
      fn(t) { const u = t, up = Math.sin(Math.min(1, u / .5) * Math.PI / 2); const a = u < .5 ? 40 + 120 * up : 160 - 120 * ((u - .5) / .5); return { an: a, ak: 10, fn: a - 20, fk: 12, tn: 14, kn: 10, tf: -14, kf: 12, lean: u < .5 ? -6 : 14 }; } },
    { id: 'cheer_pair', name: 'Cheer', pair: true, dur: .8, loop: true,
      fn(t) { const s = sin(t / .8); return { an: 150 + s * 14, ak: 12, fn: 120 - s * 14, fk: 12, tn: 5, kn: 0, tf: 5, kf: 0, y: -Math.abs(s) * 7 }; } }
  );
  BPAIRS.push(
    { id: 'hug', name: 'Hug', gap: 70, a: 'hug', b: 'hug' },
    { id: 'pushpair', name: 'Push (second staggers)', gap: 100, a: 'push', b: 'stagger' },
    { id: 'scarepair', name: 'Scare (second is scared)', gap: 190, a: 'pointscary', b: 'scared' },
    { id: 'lathifight', name: 'Lathi fight', gap: 150, a: 'lathiswing', b: 'lathiswing' },
    { id: 'dancepair', name: 'Dance together', gap: 140, a: 'dance', b: 'dance' }
  );
})();

/* ---- carry, chase, more back view ---- */
(function () {
  const TAU = Math.PI * 2, sin = x => Math.sin(x * TAU), cos = x => Math.cos(x * TAU);
  BACTS_ADD(
    { id: 'carrywalk', name: 'Walk carrying someone', pair: true, dur: 1, loop: true,
      fn(t) { const s = sin(t), c = cos(t); return { an: 72, ak: 30, fn: 78, fk: 30, tn: s * 16, kn: Math.max(0, -c) * 22, tf: -s * 16, kf: Math.max(0, c) * 22, lean: -8, y: -Math.abs(c) * 3 }; } },
    { id: 'carried', name: 'Being carried', pair: true, dur: 1, loop: true,
      fn(t) { const s = sin(t); return { an: 20, ak: 8, fn: 30, fk: 8, tn: 0, kn: 6, tf: 0, kf: 6, lean: 84, y: -Math.abs(cos(t)) * 3 }; } },
    { id: 'wave_b', name: 'Wave goodbye, facing away (back)', grp: 'Back view', view: 'back', dur: .8, loop: true,
      fn(t) { const s = sin(t / .8); return { an: 150 + s * 14, ak: 40 + s * 30, fn: 8, fk: 8 }; } },
    { id: 'dance_b', name: 'Dance, facing away (back)', grp: 'Back view', view: 'back', dur: 1, loop: true,
      fn(t) { const s = sin(t); return { an: 95 + s * 60, ak: 10, fn: 95 - s * 60, fk: 10, tn: 4, kn: Math.max(0, s) * 50, tf: 4, kf: Math.max(0, -s) * 50, lean: s * 5, y: -Math.abs(s) * 9 }; } },
    { id: 'cheer_b', name: 'Cheer, facing away (back)', grp: 'Back view', view: 'back', dur: .8, loop: true,
      fn(t) { const s = sin(t / .8); return { an: 160 + s * 14, ak: 12, fn: 160 - s * 14, fk: 12, y: -Math.abs(s) * 8 }; } },
    { id: 'hips_b', name: 'Hands on hips, facing away (back)', grp: 'Back view', view: 'back', dur: 2, loop: true,
      fn(t) { return { an: 40, ak: -70, fn: 40, fk: -70, y: sin(t / 2) * -1.5 }; } }
  );
  BPAIRS.push(
    { id: 'chase', name: 'Chase (first runs after second)', gap: 230, a: 'run', b: 'run', same: true, travel: 420, secs: 3 },
    { id: 'carry', name: 'Carry in arms (second is carried)', gap: -6, a: 'carrywalk', b: 'carried', same: true, bUp: 86, travel: 320, secs: 3.5 },
    { id: 'backwalk', name: 'Back view: stand side by side', gap: 100, a: 'stand_b', b: 'stand_b', same: true },
    { id: 'backwave', name: 'Back view: both wave goodbye', gap: 100, a: 'wave_b', b: 'wave_b', same: true },
    { id: 'backdance', name: 'Back view: dance together', gap: 110, a: 'dance_b', b: 'dance_b', same: true }
  );
})();
