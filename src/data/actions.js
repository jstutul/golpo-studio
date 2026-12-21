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
  { id: 'cycle', name: 'Ride a bicycle', dur: 2 * Math.PI / 7, loop: true,
    props: [{ key: 'bicycle', x: 10, y: 0, layer: 'back' }],
    fn(t) {
      const a = t * 7, pn = [10 + 8 + Math.cos(a) * 20, -36 + Math.sin(a) * 20], pf = [10 + 8 + Math.cos(a + Math.PI) * 20, -36 + Math.sin(a + Math.PI) * 20];
      return actSolve({ x: -10, y: 8, lean: 28, handN: [10 + 52, -96], handF: [10 + 50, -96], footN: [pn[0] + 6, pn[1] - 2], footF: [pf[0] + 6, pf[1] - 2] });
    } },
  { id: 'moto', name: 'Ride a motorbike', dur: 2 * Math.PI / 14, loop: true,
    props: [{ key: 'motorbike', x: 0, y: 0, layer: 'back' }],
    fn() { return actSolve({ x: -20, y: 6, lean: 14, handN: [66, -110], handF: [64, -112], footN: [20, -44], footF: [14, -46] }); } },
  { id: 'kick', name: 'Kick a football', dur: 1.6, loop: false,
    props: [{ key: 'football', x: 72, y: 0, layer: 'front', mv: { t0: .55, t1: 1.6, x2: 520, y2: 0, arc: 150, spin: 4 } }],
    keys: [
      { t: 0, an: 10, ak: 15, fn: 10, fk: 15, tn: 0, kn: 0, tf: 0, kf: 0, lean: 0 },
      { t: .3, an: 40, ak: 20, fn: -35, fk: 30, tn: -35, kn: 70, tf: 5, kf: 5, lean: -4 },
      { t: .5, an: 55, ak: 20, fn: -45, fk: 30, tn: 52, kn: 12, tf: 4, kf: 4, lean: 6 },
      { t: .7, an: 50, ak: 25, fn: -30, fk: 30, tn: 72, kn: 0, tf: 3, kf: 3, lean: 10 },
      { t: 1.2, an: 15, ak: 15, fn: 10, fk: 15, tn: 5, kn: 5, tf: 0, kf: 0, lean: 0 }
    ] },
  { id: 'umbrella', name: 'Walk holding an umbrella', dur: .8, loop: true,
    props: [{ key: 'umbrella', attach: 'hn', x: 0, y: 4, rot: -12, layer: 'front' }],
    fn(t) {
      const s = Math.sin(t / .8 * 2 * Math.PI), c = Math.cos(t / .8 * 2 * Math.PI);
      return { an: 65, ak: 35, fn: 5 - s * 28, fk: 20, tn: s * 28, kn: Math.max(0, -c) * 38, tf: -s * 28, kf: Math.max(0, c) * 38, y: -Math.abs(c) * 3, lean: 2 };
    } },
  { id: 'bagwalk', name: 'Walk carrying a bag', dur: .8, loop: true,
    props: [{ key: 'bag', attach: 'hn', x: 12, y: 52, s: .55, layer: 'front' }],
    fn(t) {
      const s = Math.sin(t / .8 * 2 * Math.PI), c = Math.cos(t / .8 * 2 * Math.PI);
      return { an: 6, ak: 8, fn: -s * 30, fk: 20, tn: s * 28, kn: Math.max(0, -c) * 38, tf: -s * 28, kf: Math.max(0, c) * 38, y: -Math.abs(c) * 3 };
    } },
  { id: 'phone', name: 'Talk on the phone', dur: 2, loop: true,
    props: [{ key: 'phone', attach: 'hn', x: -6, y: 42, rot: -10, s: .8, layer: 'front' }],
    keys: [
      { t: 0, an: 130, ak: 80, fn: 8, fk: 10, lean: 0, y: 0 },
      { t: 1, an: 128, ak: 84, fn: 18, fk: 30, lean: 1, y: -1 }
    ] },
  { id: 'tea', name: 'Drink tea', dur: 3, loop: true,
    props: [{ key: 'tea', attach: 'hn', x: 4, y: 4, s: .8, layer: 'front' }],
    keys: [
      { t: 0, an: 40, ak: 70, fn: 8, fk: 10 },
      { t: .9, an: 105, ak: 115, fn: 8, fk: 10, lean: 3 },
      { t: 1.8, an: 105, ak: 115, fn: 8, fk: 10, lean: 3 },
      { t: 2.6, an: 40, ak: 70, fn: 8, fk: 10 }
    ] },
  { id: 'dance', name: 'Dance', dur: .8, loop: true,
    keys: [
      { t: 0, an: 160, ak: 20, fn: 40, fk: 90, tn: 12, kn: 25, tf: -12, kf: 5, lean: -4, y: 0 },
      { t: .2, an: 150, ak: 10, fn: 60, fk: 80, tn: 0, kn: 0, tf: 0, kf: 0, lean: 0, y: -10 },
      { t: .4, an: 40, ak: 90, fn: 160, fk: 20, tn: -12, kn: 5, tf: 12, kf: 25, lean: 4, y: 0 },
      { t: .6, an: 60, ak: 80, fn: 150, fk: 10, tn: 0, kn: 0, tf: 0, kf: 0, lean: 0, y: -10 }
    ] }
);
