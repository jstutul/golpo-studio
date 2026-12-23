/* ===== Stage rendering, selection, pointer editing, playback ===== */
const stage = $('#stage'), sctx = stage.getContext('2d');
const FONT = '"Hind Siliguri","Noto Sans Bengali","Inter",sans-serif';
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function objBox(o) {
  if (o.kind === 'char') {
    const bt = BODY[o.char.body] || BODY.normal, hw = 56 * Math.max(bt.bw, bt.hw * .95) + 12;
    return { x0: -hw, x1: hw, y0: -(205 + 50 * bt.hw * 1.9 + 20) * bt.h, y1: 8 };
  }
  if (o.kind === 'prop') { const p = propById(o.key); return { x0: -p.w / 2, x1: p.w / 2, y0: -p.h, y1: 4 }; }
  if (o.kind === 'image') return { x0: -o.iw / 2, x1: o.iw / 2, y0: -o.ih, y1: 0 };
  sctx.font = (o.text.bold ? '700 ' : '500 ') + o.text.size + 'px ' + FONT;
  const lines = String(o.text.str).split('\n'); let w = 20; lines.forEach(l => { w = Math.max(w, sctx.measureText(l).width); });
  const h = lines.length * o.text.size * 1.3;
  return { x0: -w / 2 - 8, x1: w / 2 + 8, y0: -h / 2 - 4, y1: h / 2 + 4 };
}
function flipFactor(o, t) { return o.kind === 'text' ? 1 : (facingFlip(o, t) ? -1 : 1); }
function toStage(o, ev, lx, ly, t) {
  const f = flipFactor(o, t), a = ev.r * Math.PI / 180, x = lx * ev.s * f, y = ly * ev.s;
  return { x: ev.x + x * Math.cos(a) - y * Math.sin(a), y: ev.y + x * Math.sin(a) + y * Math.cos(a) };
}
function toLocal(o, ev, px, py, t) {
  const f = flipFactor(o, t), a = -ev.r * Math.PI / 180, dx = px - ev.x, dy = py - ev.y;
  return { x: (dx * Math.cos(a) - dy * Math.sin(a)) / (ev.s * f), y: (dx * Math.sin(a) + dy * Math.cos(a)) / ev.s };
}

function activeVoice(sc, o, t) { return sc.clips.find(c => c.type === 'voice' && c.objId === o.id && t >= c.start && t < c.start + c.dur); }
function mouthAt(sc, o, t) {
  const c = activeVoice(sc, o, t); if (!c) return 0;
  const a = c.asset && S.assets.get(c.asset), lt = t - c.start;
  if (a && a.env) { const i = Math.max(0, (lt + .045) * 30 * rateOf(c)), i0 = Math.floor(i), f = i - i0; return clamp(lerp(a.env[i0] || 0, a.env[i0 + 1] || 0, f) * 1.05, 0, 1); }   // mouth moves a hair before the sound
  return clamp(.45 + .55 * Math.sin(lt * 17) * Math.sin(lt * 5.3 + 1), 0, 1) * (.55 + .45 * Math.abs(Math.sin(lt * 3.1)));
}

function shapeAt(sc, o, t) {
  const c = activeVoice(sc, o, t); if (!c) return .5;
  const a = c.asset && S.assets.get(c.asset), lt = t - c.start;
  if (a && a.shp) { const i = Math.max(0, Math.floor((lt + .045) * 30 * rateOf(c))); return a.shp[i] == null ? .5 : a.shp[i]; }
  return .5 + .5 * Math.sin(lt * 6.1);
}
function drawBG(ctx, sc, t) {
  const b = sc.bg;
  if (b.type === 'color') { ctx.fillStyle = b.color; ctx.fillRect(0, 0, W, H); return; }
  if (b.type === 'image') {
    const a = S.assets.get(b.asset);
    if (a && a.img && a.img.complete && a.img.naturalWidth) { const k = Math.max(W / a.img.naturalWidth, H / a.img.naturalHeight), w = a.img.naturalWidth * k, h = a.img.naturalHeight * k; ctx.drawImage(a.bmp || a.img, (W - w) / 2, (H - h) / 2, w, h); }
    else { ctx.fillStyle = '#9aa8a0'; ctx.fillRect(0, 0, W, H); }
    return;
  }
  bgById(b.id).draw(ctx, W, H, t);
}

function drawObject(ctx, sc, o, t) {
  const ev = evalObj(o, t); if (ev.o <= .001) return;
  if (o.kind === 'char' && S.p.shadow !== false) { const h = GROUND - ev.y; if (h > -30 && h < 400) { ctx.save(); ctx.globalAlpha = clamp(ev.o, 0, 1) * .2 * (1 - clamp(h / 400, 0, 1)); ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(ev.x, GROUND + 4, 48 * ev.s * (1 - clamp(h / 700, 0, .4)), 9 * ev.s, 0, 0, 7); ctx.fill(); ctx.restore(); } }
  ctx.save(); ctx.translate(ev.x, ev.y); ctx.rotate(ev.r * Math.PI / 180); const f = flipFactor(o, t); ctx.scale(ev.s * f, ev.s); ctx.globalAlpha = clamp(ev.o, 0, 1);
  if (o.kind === 'char') {
    const st = stateAt(o, t);
    const mv = ev.spd > 14, pz = mv && st.pose === 'act_stand_s' ? 'stand' : st.pose;
    drawChar(ctx, o.char, { t, pt: t - st.t, pose: pz, expr: st.expr, mouth: mouthAt(sc, o, t), walk: mv && pz === 'stand', dist: pathDist(o, t), sc: ev.s, run: ev.spd > 330, shape: shapeAt(sc, o, t) });
  } else if (o.kind === 'prop') propById(o.key).draw(ctx, t);
  else if (o.kind === 'image') {
    const a = S.assets.get(frameAsset(o, t));
    if (a && a.img && a.img.complete && a.img.naturalWidth) ctx.drawImage(a.bmp || a.img, -o.iw / 2, -o.ih, o.iw, o.ih);
    else { ctx.fillStyle = 'rgba(120,130,125,.4)'; ctx.fillRect(-o.iw / 2, -o.ih, o.iw, o.ih); }
  } else {
    const tx = o.text; ctx.font = (tx.bold ? '700 ' : '500 ') + tx.size + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const lines = String(tx.str).split('\n'), lh = tx.size * 1.3, y0 = -(lines.length - 1) * lh / 2;
    if (tx.outline) { ctx.lineWidth = tx.size / 5; ctx.strokeStyle = INK; ctx.lineJoin = 'round'; lines.forEach((l, i) => ctx.strokeText(l, 0, y0 + i * lh)); }
    ctx.fillStyle = tx.color; lines.forEach((l, i) => ctx.fillText(l, 0, y0 + i * lh));
  }
  ctx.restore();
}

function wrapText(ctx, text, maxW) {
  const out = [];
  String(text).split('\n').forEach(par => {
    let line = '';
    par.split(/\s+/).forEach(w => { const test = line ? line + ' ' + w : w; if (ctx.measureText(test).width > maxW && line) { out.push(line); line = w; } else line = test; });
    out.push(line);
  });
  return out;
}
function drawSubs(ctx, sc, t) {
  const mode = S.p.subs; if (mode === 'off') return;
  sc.clips.forEach(c => {
    if (c.type !== 'voice' || !c.text || t < c.start || t >= c.start + c.dur) return;
    const o = sc.objs.find(q => q.id === c.objId); if (!o) return;
    if (mode === 'bar') {
      ctx.font = '600 34px ' + FONT; const lines = wrapText(ctx, c.text, W - 200), lh = 44, bh = lines.length * lh + 20;
      let mw = 0; lines.forEach(l => { mw = Math.max(mw, ctx.measureText(l).width); });
      ctx.fillStyle = 'rgba(0,0,0,.62)'; rr(ctx, W / 2 - mw / 2 - 24, H - 30 - bh, mw + 48, bh, 14); ctx.fill();
      ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, W / 2, H - 30 - bh + 10 + lh / 2 + i * lh)); return;
    }
    const ev = evalObj(o, t); if (ev.o < .05) return;
    const top = objBox(o).y0 * ev.s, hx = ev.x, hy = ev.y + top;
    ctx.font = '600 28px ' + FONT; const lines = wrapText(ctx, c.text, 400), lh = 37; let mw = 0; lines.forEach(l => { mw = Math.max(mw, ctx.measureText(l).width); });
    const bw = mw + 40, bh = lines.length * lh + 22, bx = clamp(hx - bw / 2, 16, W - bw - 16), by = Math.max(14, hy - 30 - bh), tx = clamp(hx, bx + 26, bx + bw - 26);
    ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(tx - 14, by + bh - 2); ctx.lineTo(clamp(hx, bx + 8, bx + bw - 8), Math.min(hy - 6, by + bh + 46)); ctx.lineTo(tx + 14, by + bh - 2); ctx.closePath(); P(ctx, '#fff', 3.5);
    rr(ctx, bx, by, bw, bh, 18); P(ctx, '#fff', 3.5);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(tx - 12, by + bh); ctx.lineTo(tx + 12, by + bh); ctx.stroke();
    ctx.fillStyle = '#1d1a17'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; lines.forEach((l, i) => ctx.fillText(l, bx + bw / 2, by + 11 + lh / 2 + i * lh));
  });
}

function handlesOf(o, t) {
  const ev = evalObj(o, t), b = objBox(o);
  return { ev, b, scale: toStage(o, ev, b.x1, b.y1, t), rot: toStage(o, ev, (b.x0 + b.x1) / 2, b.y0 - 38 / Math.max(.2, ev.s), t) };
}
function drawSel(ctx, o, t) {
  const h = handlesOf(o, t), b = h.b, ev = h.ev;
  const c = [[b.x0, b.y0], [b.x1, b.y0], [b.x1, b.y1], [b.x0, b.y1]].map(q => toStage(o, ev, q[0], q[1], t));
  ctx.save(); ctx.setLineDash([8, 6]); ctx.lineWidth = 2.5; ctx.strokeStyle = '#19e0a4'; ctx.beginPath(); c.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath(); ctx.stroke(); ctx.setLineDash([]);
  const top = toStage(o, ev, (b.x0 + b.x1) / 2, b.y0, t); ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(h.rot.x, h.rot.y); ctx.stroke();
  [h.scale, h.rot].forEach(p => { ctx.beginPath(); ctx.arc(p.x, p.y, 9, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = '#0b8f6b'; ctx.lineWidth = 3; ctx.stroke(); });
  ctx.restore();
}

const TRANS_D = .8; let OFA = null, OFB = null;
function offCtx(which) { const k = which ? 'OFB' : 'OFA'; let c = which ? OFB : OFA; if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; if (which) OFB = c; else OFA = c; } return c; }
function renderTransition(ctx, sc, si, t, opts) {
  const A = offCtx(0), B = offCtx(1), prev = S.p.scenes[si - 1], e = EASE.inout(clamp(t / TRANS_D, 0, 1));
  renderScene(A.getContext('2d'), prev, prev.dur, { noTrans: true }); renderScene(B.getContext('2d'), sc, t, { noTrans: true });
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  const tr = sc.trans;
  if (tr === 'slideL') { ctx.drawImage(A, -e * W, 0); ctx.drawImage(B, W - e * W, 0); }
  else if (tr === 'slideR') { ctx.drawImage(A, e * W, 0); ctx.drawImage(B, -W + e * W, 0); }
  else {
    ctx.drawImage(A, 0, 0);
    if (tr === 'wipe') { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, e * W, H); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore(); }
    else if (tr === 'circle') { ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, e * Math.hypot(W, H) / 2, 0, Math.PI * 2); ctx.clip(); ctx.drawImage(B, 0, 0); ctx.restore(); }
    else if (tr === 'zoom') { const k = 1.4 - .4 * e; ctx.globalAlpha = e; ctx.drawImage(B, W / 2 - W * k / 2, H / 2 - H * k / 2, W * k, H * k); ctx.globalAlpha = 1; }
    else { ctx.globalAlpha = e; ctx.drawImage(B, 0, 0); ctx.globalAlpha = 1; }
  }
  if (opts.sel && S.sel) { const so = sc.objs.find(q => q.id === S.sel); if (so) drawSel(ctx, so, t); }
  ctx.restore();
}
/* camera shots: each has the time it must be in place (t), zoom (z), focus (fx, fy) and how long the move takes (m).
   The camera holds the previous shot, then glides to the next one just before its time. */
/* an animated picture (frames from a Flash export) shows frame number (time x fps), looping unless told not to */
function frameAsset(o, t) {
  const f = o.frames; if (!f || !f.length) return o.asset;
  const i = Math.floor(Math.max(0, t) * (o.fps || 12)); return f[o.loop === false ? Math.min(i, f.length - 1) : i % f.length];
}
function camShotState(ks, t) {
  let cur = { z: 1, fx: .5, fy: .5 }, prevT = 0;
  for (const k of ks) {
    const m = k.m == null ? 1 : k.m, a = Math.max(k.t - m, prevT);
    if (t >= k.t) { cur = { z: k.z, fx: k.fx, fy: k.fy }; prevT = k.t; continue; }
    if (t > a) { const u = EASE.inout(clamp((t - a) / Math.max(.05, k.t - a), 0, 1)); cur = { z: lerp(cur.z, k.z, u), fx: lerp(cur.fx, k.fx, u), fy: lerp(cur.fy, k.fy, u) }; }
    break;
  }
  return cur;
}
function camState(sc, t) {
  const c = sc.cam; if (!c) return null;
  let z, fxx = c.fx, fyy = c.fy;
  if (c.k && c.k.length) { const q = camShotState(c.k, t); z = q.z; fxx = q.fx; fyy = q.fy; }
  else { const u = clamp(t / Math.max(.1, sc.dur), 0, 1); z = lerp(c.zA || 1, c.zB || 1, u); }
  let sx = 0, sy = 0;
  if (c.sh && t >= (c.shA || 0) && t <= (c.shB == null ? sc.dur : c.shB)) { const a = c.shA || 0, b = c.shB == null ? sc.dur : c.shB, k = 1 - (t - a) / Math.max(.2, b - a) * .6; sx = (Math.sin(t * 53) + .6 * Math.sin(t * 31 + 1)) * c.sh * k; sy = (Math.sin(t * 47 + 2) + .6 * Math.sin(t * 29)) * c.sh * k * .7; }
  if (z <= 1.001 && !sx && !sy) return null;
  const hw = W / (2 * z), hh = H / (2 * z), cx = clamp((fxx == null ? .5 : fxx) * W, hw, W - hw), cy = clamp((fyy == null ? .5 : fyy) * H, hh, H - hh);
  return { z, cx, cy, sx, sy };
}
function drawFX(ctx, sc, t) {
  const f = sc.fx; if (!f) return;
  if (f.red) { ctx.fillStyle = 'rgba(130,0,12,.3)'; ctx.fillRect(0, 0, W, H); }
  if (f.fog) for (let i = 0; i < 4; i++) { const x = ((t * 16 * (i + 1) * .6 + i * 420) % (W + 800)) - 400, y = 430 + i * 62, g = ctx.createRadialGradient(x + 400, y, 10, x + 400, y, 380); g.addColorStop(0, 'rgba(222,232,238,.24)'); g.addColorStop(1, 'rgba(222,232,238,0)'); ctx.fillStyle = g; ctx.fillRect(x, y - 220, 800, 440); }
  if (f.rain) { ctx.strokeStyle = 'rgba(210,230,245,.55)'; ctx.lineWidth = 2.5; for (let i = 0; i < 110; i++) { const x = (i * 97 + t * 190) % (W + 100) - 50, y = (i * 53 + t * 760) % H; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 9, y + 28); ctx.stroke(); } }
  if (f.flick) { ctx.fillStyle = 'rgba(0,0,0,' + (.08 + .16 * Math.abs(Math.sin(t * 23) * Math.sin(t * 7.3))) + ')'; ctx.fillRect(0, 0, W, H); }
  if (f.vig) { const g = ctx.createRadialGradient(W / 2, H / 2, H * .32, W / 2, H / 2, H * .98); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.78)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
  if (f.light) { const slot = Math.floor(t / 2.4), r = Math.abs(Math.sin(slot * 12.9898) * 43758.5453) % 1; if (r > .3) { const d = t - (slot * 2.4 + r * 1.5); if ((d >= 0 && d < .1) || (d >= .2 && d < .32)) { ctx.fillStyle = 'rgba(235,240,255,.8)'; ctx.fillRect(0, 0, W, H); } } }
}
function renderScene(ctx, sc, t, opts) {
  opts = opts || {};
  const si = S.p.scenes.indexOf(sc);
  if (!opts.noTrans && !S.exportOne && si > 0 && sc.trans && sc.trans !== 'none' && t < TRANS_D) { renderTransition(ctx, sc, si, t, opts); drawWM(ctx); return; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  const cs = (S.playing || S.exporting || S.camPrev) ? camState(sc, t) : null;
  if (cs) { ctx.save(); ctx.translate(W / 2 + cs.sx, H / 2 + cs.sy); ctx.scale(cs.z, cs.z); ctx.translate(-cs.cx, -cs.cy); }
  drawBG(ctx, sc, t);
  sc.objs.forEach(o => drawObject(ctx, sc, o, t));
  if (cs) ctx.restore();
  drawFX(ctx, sc, t);
  drawSubs(ctx, sc, t);
  let fade = 0; if (sc.fadeIn && t < .5) fade = Math.max(fade, 1 - t / .5); if (sc.fadeOut && t > sc.dur - .5) fade = Math.max(fade, (t - (sc.dur - .5)) / .5);
  if (fade > 0) { ctx.fillStyle = 'rgba(0,0,0,' + clamp(fade, 0, 1) + ')'; ctx.fillRect(0, 0, W, H); }
  if (!opts.noTrans) drawWM(ctx);
  if (opts.sel && S.sel) { const so = sc.objs.find(q => q.id === S.sel); if (so) drawSel(ctx, so, t); }
  ctx.restore();
}
function drawStage() {
  renderScene(sctx, scene(), S.t, { sel: !S.playing && !S.exporting && !S.camPrev && !S.frameMode });
  if (S.frameMode && !S.exporting) drawFrameBox(sctx);
  if (S.vx) vFrame();
}
/* "Frame a portion": the dashed box shows what the camera will fill the screen with */
function drawFrameBox(ctx) {
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  const r = S.frameRect;
  if (r) {
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(r.x, r.y, r.w, r.h); ctx.fill('evenodd');
    ctx.setLineDash([14, 9]); ctx.lineWidth = 4; ctx.strokeStyle = '#ffd34d'; ctx.strokeRect(r.x, r.y, r.w, r.h);
  } else {
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, H - 56, W, 56); ctx.fillStyle = '#fff'; ctx.font = '600 26px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('Drag a box over the part you want to zoom into (or just click a spot)', W / 2, H - 19);
  }
  ctx.restore();
}

/* ---- pointer editing ---- */
let DRAG = null;
function stagePt(e) { const r = stage.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
function hitTest(p) {
  const sc = scene();
  for (let i = sc.objs.length - 1; i >= 0; i--) {
    const o = sc.objs[i], ev = evalObj(o, S.t); if (ev.o < .05) continue;
    const l = toLocal(o, ev, p.x, p.y, S.t), b = objBox(o), pad = 6;
    if (l.x >= b.x0 - pad && l.x <= b.x1 + pad && l.y >= b.y0 - pad && l.y <= b.y1 + pad) return o;
  }
  return null;
}
/* frame mode: drag a box (kept 16:9) to make a camera shot */
let FR = null;
function frameRectFrom(a, b) {
  const dx = b.x - a.x, dy = b.y - a.y, w = Math.max(Math.abs(dx), Math.abs(dy) * W / H), h = w * H / W, sx = dx < 0 ? -1 : 1, sy = dy < 0 ? -1 : 1;
  return { x: sx > 0 ? a.x : a.x - w, y: sy > 0 ? a.y : a.y - h, w, h };
}
stage.addEventListener('pointerdown', e => {
  if (S.playing) return;
  if (S.frameMode) { FR = { p0: stagePt(e) }; S.frameRect = null; stage.setPointerCapture(e.pointerId); e.preventDefault(); return; }
  if (S.camPrev) { toast('Turn off Preview camera in the scene panel to edit.'); return; }
  const p = stagePt(e), so = selObj(); let mode = null, o = null;
  if (so) { const h = handlesOf(so, S.t); if (dist(p, h.scale) < 18) { mode = 'scale'; o = so; } else if (dist(p, h.rot) < 18) { mode = 'rot'; o = so; } }
  if (!mode) {
    o = hitTest(p);
    if (!o) { S.sel = null; S.selKey = null; S.selClip = null; refreshSel(); return; }
    mode = 'move'; if (S.sel !== o.id) { S.sel = o.id; S.selKey = null; S.selClip = null; refreshSel(); }
  }
  commit();
  const ev0 = evalObj(o, S.t), b = objBox(o), c0 = toStage(o, ev0, (b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, S.t);
  DRAG = { mode, o, p0: p, ev0, c0 }; stage.setPointerCapture(e.pointerId); e.preventDefault();
});
stage.addEventListener('pointermove', e => {
  const p = stagePt(e);
  if (FR) { S.frameRect = frameRectFrom(FR.p0, p); drawStage(); return; }
  if (!DRAG) { if (!S.playing) { const so = selObj(); let cur = 'default'; if (so) { const h = handlesOf(so, S.t); if (dist(p, h.scale) < 18 || dist(p, h.rot) < 18) cur = 'pointer'; } if (cur === 'default' && hitTest(p)) cur = 'move'; stage.style.cursor = cur; } return; }
  const { mode, o, p0, ev0, c0 } = DRAG;
  if (mode === 'move') setKey(o, S.t, { x: r2(ev0.x + p.x - p0.x), y: r2(ev0.y + p.y - p0.y) });
  else if (mode === 'scale') setKey(o, S.t, { s: r2(clamp(ev0.s * dist(p, c0) / Math.max(10, dist(p0, c0)), .1, 6)) });
  else { const o0 = { x: ev0.x, y: ev0.y }, d = Math.atan2(p.y - o0.y, p.x - o0.x) - Math.atan2(p0.y - o0.y, p0.x - o0.x); setKey(o, S.t, { r: r2(ev0.r + d * 180 / Math.PI) }); }
  drawStage(); syncInspectorFields();
});
const endDrag = () => { if (!DRAG) return; DRAG = null; renderTimeline(); markDirty(); };
function endFrame(e) {
  if (!FR) return; const p = stagePt(e), p0 = FR.p0; FR = null;
  let r = frameRectFrom(p0, p), z;
  if (r.w < 40) { z = 1.8; r = { x: p0.x - W / z / 2, y: p0.y - H / z / 2, w: W / z, h: H / z }; } else z = clamp(W / r.w, 1, 4);
  addCamShot(r2(z), r2(clamp((r.x + r.w / 2) / W, 0, 1)), r2(clamp((r.y + r.h / 2) / H, 0, 1)));
}
stage.addEventListener('pointerup', e => { if (FR) endFrame(e); else endDrag(); }); stage.addEventListener('pointercancel', e => { if (FR) { FR = null; S.frameRect = null; drawStage(); } else endDrag(); });

/* ---- transport ---- */
function setG(g) {
  g = clamp(g, 0, totalDur()); let i = 0, acc = 0;
  for (; i < S.p.scenes.length; i++) { if (g < acc + S.p.scenes[i].dur || i === S.p.scenes.length - 1) break; acc += S.p.scenes[i].dur; }
  const changed = i !== S.si; S.si = i; S.t = clamp(g - acc, 0, S.p.scenes[i].dur);
  if (changed) { S.selKey = null; S.selClip = null; if (S.sel && !getObj(S.sel)) S.sel = null; if (!S.exporting) refreshAll(); }   /* no big screen refresh in the middle of a recording: it made the video jump at scene changes */
}
function play() {
  if (S.playing) return; if (gTime() >= totalDur() - .05) setG(0);
  ensureAudio(); S.playing = true; S.g0 = gTime(); S.pT0 = performance.now(); startAudio(S.g0); setPlayIcon(); requestAnimationFrame(tick);
}
function tick() {
  if (!S.playing) return;
  const g = S.g0 + (performance.now() - S.pT0) / 1000;
  const lim = S.stopAt != null ? S.stopAt : totalDur();
  if (g >= lim) { setG(Math.min(lim - .001, totalDur())); S.stopAt = null; stopPlay(); return; }
  setG(g); drawStage();
  if (S.vt) { const now = performance.now(); if (now - S.vtLast >= 31) { S.vt.requestFrame(); S.vtLast = now; } }
  if (!S.exporting) updatePlayhead(); requestAnimationFrame(tick);
}
/* vertical (9:16) copy of the stage, used for phone exports */
function vFrame() {
  const v = S.vx, c = v.ctx, VW = 720, VH = 1280; c.setTransform(1, 0, 0, 1, 0, 0);
  if (v.mode === 'crop') {
    const sc = scene(), clip = sc.clips.find(q => q.type === 'voice' && S.t >= q.start && S.t <= q.start + q.dur);
    const who = clip && sc.objs.find(o => o.id === clip.objId), tg = who ? evalObj(who, S.t).x : v.fx;
    v.fx += (clamp(tg, 203, W - 203) - v.fx) * .15;
    c.drawImage(stage, v.fx - 202.5, 0, 405, 720, 0, 0, VW, VH);
  } else {
    c.fillStyle = '#0d0d16'; c.fillRect(0, 0, VW, VH);
    try { c.filter = 'blur(26px) brightness(.55)'; c.drawImage(stage, 0, 0, W, H, -(VH * W / H - VW) / 2, 0, VH * W / H, VH); c.filter = 'none'; } catch (e) { c.filter = 'none'; }
    const h = 720 * VW / W, y = Math.round((VH - h) / 2);
    c.drawImage(stage, 0, 0, W, H, 0, y, VW, h);
    if (v.title) { c.font = '700 54px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 8; c.strokeStyle = '#000'; c.fillStyle = '#fff'; const ls = v.title.split('\n'); ls.forEach((l, i) => { const yy = y / 2 + (i - (ls.length - 1) / 2) * 64; c.strokeText(l, VW / 2, yy, VW - 60); c.fillText(l, VW / 2, yy, VW - 60); }); }
  }
}
function stopPlay() {
  const was = S.playing; S.playing = false; stopAudio(); setPlayIcon(); drawStage(); updatePlayhead();
  if (was && S.onEnd) { const f = S.onEnd; S.onEnd = null; f(); }
}
function togglePlay() { S.playing ? stopPlay() : play(); }
function seekScene(t) { if (S.playing) stopPlay(); S.t = clamp(t, 0, scene().dur); drawStage(); updatePlayhead(); syncInspectorFields(); }
