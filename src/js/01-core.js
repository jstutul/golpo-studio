'use strict';
/* ===== Core: state, helpers, keyframe maths, undo ===== */
const W = 1280, H = 720, GROUND = 640;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Math.random().toString(36).slice(2, 9);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const r2 = v => Math.round(v * 100) / 100;
const snapT = t => Math.round(t * 20) / 20;
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function fmtT(t) { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); }

const EASE = {
  linear: t => t,
  inout: t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2,
  in: t => t * t,
  out: t => 1 - (1 - t) * (1 - t),
  back: t => { const c = 1.70158, c3 = c + 1; return 1 + c3 * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); },
  bounce: t => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75; if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375; return n * (t -= 2.625 / d) * t + .984375; },
  hold: t => t >= 1 ? 1 : 0
};
const EASE_NAMES = { linear: 'Linear (walking)', inout: 'Smooth', in: 'Ease in', out: 'Ease out', back: 'Overshoot', bounce: 'Bounce', hold: 'Hold then jump' };

/* ---- project model ---- */
const S = {
  p: null, si: 0, t: 0, sel: null, selKey: null, selClip: null,
  playing: false, exporting: false, zoom: 90, tab: 'chars', undo: [], redo: [],
  assets: new Map(), g0: 0, pT0: 0
};

function newScene(name) {
  return { id: uid(), name: name || 'Scene', dur: 8, bg: { type: 'preset', id: 'village', color: '#bfe6f5', asset: null }, fadeIn: false, fadeOut: false, trans: 'none', objs: [], clips: [] };
}
function newProject() {
  return { v: 1, name: 'My cartoon', subs: 'bubble', music: { asset: null, vol: .5 }, scenes: [newScene('Scene 1')] };
}
const scene = () => S.p.scenes[S.si];
const getObj = id => scene().objs.find(o => o.id === id);
const selObj = () => S.sel ? getObj(S.sel) : null;
const sceneStart = i => S.p.scenes.slice(0, i).reduce((a, s) => a + s.dur, 0);
const totalDur = () => sceneStart(S.p.scenes.length);
const gTime = () => sceneStart(S.si) + S.t;

/* ---- keyframes ---- */
const defEase = o => o.kind === 'char' ? 'linear' : 'inout';
function mkKey(t, x, y, s, r, op, e) { return { t, x, y, s, r, o: op, e: e || 'linear' }; }
function evalObj(o, t) {
  const k = o.keys, n = k.length;
  if (t <= k[0].t) return { ...k[0], spd: 0 };
  if (t >= k[n - 1].t) return { ...k[n - 1], spd: 0 };
  let i = 0; while (i < n - 1 && k[i + 1].t <= t) i++;
  const a = k[i], b = k[i + 1], span = Math.max(.01, b.t - a.t), u = (EASE[b.e || 'linear'] || EASE.linear)((t - a.t) / span);
  return { t, x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), s: lerp(a.s, b.s, u), r: lerp(a.r, b.r, u), o: lerp(a.o, b.o, u), spd: Math.hypot(b.x - a.x, b.y - a.y) / span };
}
function pathDist(o, t) {
  let d = 0; const k = o.keys;
  for (let i = 0; i < k.length - 1; i++) {
    const a = k[i], b = k[i + 1];
    if (t >= b.t) d += Math.hypot(b.x - a.x, b.y - a.y);
    else { if (t > a.t) { const ev = evalObj(o, t); d += Math.hypot(ev.x - a.x, ev.y - a.y); } break; }
  }
  return d;
}
function setKey(o, t, patch, ease) {
  t = Math.max(0, snapT(t));
  let k = o.keys.find(q => Math.abs(q.t - t) < .025);
  if (k) { Object.assign(k, patch); if (ease) k.e = ease; return k; }
  const b = evalObj(o, t);
  k = mkKey(t, b.x, b.y, b.s, b.r, b.o, ease || defEase(o));
  Object.assign(k, patch);
  o.keys.push(k); o.keys.sort((a, c) => a.t - c.t);
  return k;
}
function stateAt(o, t) {
  let st = o.states[0];
  for (const s of o.states) if (s.t <= t + .001) st = s; else break;
  return st;
}
function setState(o, t, patch) {
  t = Math.max(0, snapT(t));
  let s = o.states.find(q => Math.abs(q.t - t) < .025);
  if (!s) { const c = stateAt(o, t); s = { t, expr: c.expr, pose: c.pose }; o.states.push(s); o.states.sort((a, b) => a.t - b.t); }
  Object.assign(s, patch);
}
function facingFlip(o, t) {
  if (!o.autoFace) return o.flip;
  let dir = 0;
  for (let i = 0; i < o.keys.length - 1; i++) {
    const a = o.keys[i], b = o.keys[i + 1];
    if (a.t > t) break;
    const dx = b.x - a.x; if (Math.abs(dx) > 20) dir = dx < 0 ? -1 : 1;
  }
  return dir ? dir < 0 : o.flip;
}

/* ---- objects ---- */
function mkObj(kind, name, extra, x, y) {
  const o = { id: uid(), kind, name, keys: [], states: [{ t: 0, expr: 'neutral', pose: 'stand' }], flip: false, autoFace: kind === 'char' };
  Object.assign(o, extra);
  o.keys.push(mkKey(0, x == null ? W / 2 : x, y == null ? GROUND : y, 1, 0, 1, defEase(o)));
  return o;
}

/* ---- undo / redo ---- */
function snapshot() { return JSON.stringify({ p: S.p, si: S.si }); }
function commit() {
  S.undo.push(snapshot()); if (S.undo.length > 80) S.undo.shift(); S.redo.length = 0; markDirty(); updateUndoBtns();
}
function restore(str) {
  const d = JSON.parse(str); S.p = d.p; S.si = clamp(d.si, 0, S.p.scenes.length - 1);
  S.t = clamp(S.t, 0, scene().dur);
  if (S.sel && !getObj(S.sel)) S.sel = null; S.selKey = null; S.selClip = null;
}
function doUndo() { if (!S.undo.length) return; S.redo.push(snapshot()); restore(S.undo.pop()); refreshAll(); markDirty(); updateUndoBtns(); }
function doRedo() { if (!S.redo.length) return; S.undo.push(snapshot()); restore(S.redo.pop()); refreshAll(); markDirty(); updateUndoBtns(); }
function updateUndoBtns() { $('#btnUndo').disabled = !S.undo.length; $('#btnRedo').disabled = !S.redo.length; }

let toastT;
function toast(msg, ms) {
  let el = $('.toast'); if (el) el.remove();
  el = document.createElement('div'); el.className = 'toast'; el.textContent = msg; el.setAttribute('role', 'status'); document.body.appendChild(el);
  clearTimeout(toastT); toastT = setTimeout(() => el.remove(), ms || 2600);
}

/* ---- tiny icon set ---- */
const IC = {
  play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', pause: '<path d="M7 5v14M17 5v14"/>',
  rew: '<path d="M6 5v14M19 5L9 12l10 7z" fill="currentColor"/>', undo: '<path d="M9 14L4 9l5-5M4 9h10a6 6 0 010 12h-3"/>',
  redo: '<path d="M15 14l5-5-5-5M20 9H10a6 6 0 000 12h3"/>', trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 00-1-1H5a1 1 0 00-1 1v10a1 1 0 001 1h3"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', flip: '<path d="M12 3v18M8 7L3 12l5 5zM16 7l5 5-5 5z"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="1" fill="currentColor"/>'
};
const ic = n => '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[n] + '</svg>';
