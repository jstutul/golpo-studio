/* ---- horror sounds ---- */
Object.assign(SFX_NAMES, { thunder: 'Thunder', creak: 'Creaky door', wail: 'Ghost wail', heartbeat: 'Heartbeat', owl: 'Owl', howl: 'Howl' });
function buildSfx2() {
  let y = 0, ph = 0;
  A.sfx.thunder = mkBuf(2.4, t => { y += ((Math.random() * 2 - 1) - y) * .035; return y * Math.exp(-1.5 * t) * (t < .05 ? t / .05 : 1) * 3.2; });
  ph = 0; A.sfx.creak = mkBuf(1, (t, i, sr) => { ph += 2 * Math.PI * (180 + 260 * Math.abs(Math.sin(t * 6.3)) + 80 * Math.sin(t * 37)) / sr; return Math.sign(Math.sin(ph)) * .16 * Math.sin(Math.PI * t) + (Math.random() * 2 - 1) * .05 * Math.sin(Math.PI * t); });
  ph = 0; A.sfx.wail = mkBuf(2.4, (t, i, sr) => { ph += 2 * Math.PI * (430 + 170 * Math.sin(Math.PI * t / 2.4) + 22 * Math.sin(t * 30)) / sr; return (Math.sin(ph) + .35 * Math.sin(ph * 2)) * Math.pow(Math.sin(Math.PI * t / 2.4), 2) * .35; });
  A.sfx.heartbeat = mkBuf(1.7, t => { let v = 0;[0, .28, .85, 1.13].forEach((s, k) => { if (t >= s) { const u = t - s; v += Math.sin(2 * Math.PI * (k % 2 ? 48 : 58) * u) * Math.exp(-13 * u) * (k % 2 ? .7 : 1); } }); return v * .9; });
  ph = 0; A.sfx.owl = mkBuf(1, (t, i, sr) => { let v = 0;[[0, 390], [.5, 350]].forEach(s => { if (t >= s[0] && t < s[0] + .32) { const u = t - s[0]; ph += 2 * Math.PI * (s[1] - 60 * u) / sr; v += Math.sin(ph) * Math.sin(Math.PI * u / .32) * .5; } }); return v; });
  ph = 0; A.sfx.howl = mkBuf(2.6, (t, i, sr) => { const f = t < 1.2 ? 300 + 420 * (t / 1.2) : 720 - 280 * ((t - 1.2) / 1.4); ph += 2 * Math.PI * (f + 12 * Math.sin(t * 24)) / sr; return (Math.sin(ph) + .3 * Math.sin(ph * 3)) * Math.pow(Math.sin(Math.PI * t / 2.6), 1.5) * .3; });
}
