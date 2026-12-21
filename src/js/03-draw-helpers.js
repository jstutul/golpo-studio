/* ===== Drawing helpers used by the characters, props and backgrounds in src/data/ ===== */
/* The three lists below are filled by src/data/characters.js, props.js and backgrounds.js */
const PROPS = [], BGS = [];
const propById = id => PROPS.find(p => p.id === id) || PROPS[0];
const bgById = id => BGS.find(b => b.id === id) || BGS[0];

/* P(ctx, fill, lineWidth): fill the current path and give it the cartoon outline */
function P(ctx, fill, lw) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw || 4; ctx.strokeStyle = INK; ctx.stroke(); }

/* shapes */
function ell(c, x, y, rx, ry, fill, lw, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2); P(c, fill, lw); }
function rect(c, x, y, w, h, fill, r, lw) { c.beginPath(); rr(c, x, y, w, h, r == null ? 4 : r); P(c, fill, lw); }
function wheel(c, x, y, r, a) { c.beginPath(); c.arc(x, y, r, 0, 7); P(c, '#2b2f3a'); c.strokeStyle = '#c9ced6'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const q = a + i * Math.PI / 3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(q) * r * .7, y + Math.sin(q) * r * .7); c.stroke(); } c.beginPath(); c.arc(x, y, r * .3, 0, 7); P(c, '#c9ced6', 3); }

/* backgrounds */
function sky(c, w, h, a, b) { const g = c.createLinearGradient(0, 0, 0, h * .7); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); }
function hills(c, w, y, col, amp, ph) { c.beginPath(); c.moveTo(0, y + amp); for (let x = 0; x <= w; x += 40) c.lineTo(x, y + Math.sin(x * .006 + ph) * amp); c.lineTo(w, 720); c.lineTo(0, 720); c.closePath(); c.fillStyle = col; c.fill(); }
function cloudBG(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = 'rgba(255,255,255,.9)'; [[0, 0, 36], [38, -12, 44], [84, 2, 34], [42, 14, 40]].forEach(a => { c.beginPath(); c.arc(a[0], a[1], a[2], 0, 7); c.fill(); }); c.restore(); }

/* horror helpers */
function bone(c, x1, y1, x2, y2, w) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = INK; c.lineWidth = (w || 9) + 5; c.stroke(); c.strokeStyle = '#f1ead8'; c.lineWidth = w || 9; c.stroke(); }
function glowEye(c, x, y, r, col) { c.save(); c.shadowColor = col; c.shadowBlur = 22; c.beginPath(); c.ellipse(x, y, r, r * 1.25, 0, 0, 7); c.fillStyle = col; c.fill(); c.restore(); c.beginPath(); c.ellipse(x, y, r * .35, r * .9, 0, 0, 7); c.fillStyle = '#1a0000'; c.fill(); }
function flame(c, x, y, h, w, t, ph) {
  const f = Math.sin(t * 11 + ph) * .12 + Math.sin(t * 17 + ph * 2) * .06;
  [['#e8453c', 1, 1], ['#ffa41b', .72, .78], ['#ffe27a', .42, .5]].forEach(a => { c.beginPath(); c.moveTo(x - w * a[1] / 2, y); c.quadraticCurveTo(x - w * a[1] * .6, y - h * a[2] * .6, x + f * w, y - h * a[2]); c.quadraticCurveTo(x + w * a[1] * .6, y - h * a[2] * .6, x + w * a[1] / 2, y); c.closePath(); c.fillStyle = a[0]; c.fill(); });
}
function deadBranch(c, x, y, ang, len, d) { if (d === 0) return; const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.lineWidth = d * 4 + 3; c.strokeStyle = '#2b2118'; c.lineCap = 'round'; c.stroke(); deadBranch(c, x2, y2, ang - .45, len * .72, d - 1); deadBranch(c, x2, y2, ang + .5, len * .7, d - 1); }
function skyG(c, w, h, a, b) { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(0, 0, w, h); }
function stars(c, t, n) { c.fillStyle = '#fff'; for (let i = 0; i < n; i++) { const x = (i * 331 + 17) % 1280, y = (i * 173 + 31) % 380; c.globalAlpha = .45 + .45 * Math.abs(Math.sin(t * 1.5 + i)); c.beginPath(); c.arc(x, y, 1.2 + (i % 3) * .5, 0, 7); c.fill(); } c.globalAlpha = 1; }
function silTree(c, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); c.beginPath(); c.moveTo(-18, 0); c.quadraticCurveTo(-8, -120, -4, -190); c.lineTo(8, -190); c.quadraticCurveTo(12, -120, 20, 0); c.closePath(); c.fillStyle = '#0b0a10'; c.fill(); deadBranch(c, 0, -186, -Math.PI / 2 - .3, 80, 4); deadBranch(c, 0, -160, -Math.PI / 2 + .9, 70, 3); c.restore(); }

/* animal and building helpers */
/* eyeDot(ctx, x, y, r): simple cartoon eye with a white sparkle */
function eyeDot(c, x, y, r) { c.beginPath(); c.arc(x, y, r || 5, 0, 7); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(x + (r || 5) * .3, y - (r || 5) * .3, (r || 5) * .32, 0, 7); c.fillStyle = '#fff'; c.fill(); }
/* leg(ctx, x, yTop, length, width, colour): a rounded leg hanging down from yTop */
function leg(c, x, y, len, w, col) { c.beginPath(); rr(c, x - w / 2, y, w, len, w / 2.4); P(c, col, 3.5); }
/* curve(ctx, [x,y, x,y, ...], width, colour): a thick outlined curvy line (tails, trunks, necks) */
function curve(c, pts, w, col) {
  const path = () => { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i + 3 < pts.length + 1; i += 4) c.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); };
  c.lineCap = 'round'; c.lineJoin = 'round'; path(); c.strokeStyle = INK; c.lineWidth = w + 7; c.stroke(); path(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.lineCap = 'butt';
}
/* win(ctx, x, y, w, h, lit): window (lit = warm light inside) */
function win(c, x, y, w, h, lit) { c.beginPath(); c.rect(x, y, w, h); P(c, lit ? '#ffe28a' : '#9fd3ee', 3); c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w / 2, y + h); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); }
function door(c, x, y, w, h, col) { c.beginPath(); rr(c, x, y, w, h, 3); P(c, col || '#8a5a3a', 3.5); c.beginPath(); c.arc(x + w - 8, y + h / 2, 2.6, 0, 7); c.fillStyle = '#f2c14e'; c.fill(); }

/* two-bone leg/arm: returns the middle joint (bends towards +x when dir = 1) */
function ik2(x1, y1, x2, y2, l1, l2, dir) {
  let dx = x2 - x1, dy = y2 - y1, d = Math.min(Math.hypot(dx, dy), l1 + l2 - .5), a = Math.atan2(dy, dx);
  const k = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))));
  return [x1 + Math.cos(a + (dir || 1) * k) * l1, y1 + Math.sin(a + (dir || 1) * k) * l1];
}
function limb2(c, p, q, r, w, col, edge) { c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = INK; c.lineWidth = w + 5; c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineTo(r[0], r[1]); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.stroke(); c.lineCap = 'butt'; }
