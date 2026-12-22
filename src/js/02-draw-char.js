/* ===== Procedural cartoon characters ===== */
const INK = '#2a1d17';
const SKIN = ['#f6d5b8', '#eab98f', '#d89b6c', '#b9774a', '#8a5334', '#5e3a25'];
const HAIRC = ['#16100c', '#3a2415', '#6b4423', '#a9742f', '#d6b25e', '#b8bcc4', '#c44536', '#3b5bdb'];
const CLOTHC = ['#d94f4f', '#e8873a', '#f2c14e', '#58b368', '#2fa4a0', '#3f7fd9', '#6c5ce7', '#d65db1', '#ffffff', '#2b2f3a', '#8d6e63'];
const BODY = { normal: { h: 1, hw: 1, bw: 1 }, kid: { h: .7, hw: 1.28, bw: .85 }, big: { h: 1.02, hw: 1.06, bw: 1.38 }, thin: { h: 1.06, hw: .95, bw: .8 } };
const HAIRS = { bald: 'Bald', short: 'Short', side: 'Side part', spiky: 'Spiky', long: 'Long', bun: 'Bun', pigtails: 'Pigtails', curly: 'Curly', hijab: 'Hijab' };
const TOPS = { tee: 'T-shirt', shirt: 'Shirt', kurta: 'Panjabi', dress: 'Dress', saree: 'Saree' };
const BOTTOMS = { pants: 'Trousers', shorts: 'Shorts', lungi: 'Lungi', none: 'None (covered)' };
const EXPRS = { neutral: 'Neutral', happy: 'Happy', laugh: 'Laugh', sad: 'Sad', angry: 'Angry', surprised: 'Surprised', scared: 'Scared', sleep: 'Sleeping', cry: 'Crying' };
const POSES = { stand: 'Stand', handsup: 'Hands up', cover: 'Cover face', lie: 'Lie down', wave: 'Wave', point: 'Point', cheer: 'Cheer', ask: 'Shrug', hips: 'Hands on hips' };

function defaultChar() {
  return { skin: SKIN[2], hair: 'short', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'shirt', topC: CLOTHC[5], col2: CLOTHC[2], bottom: 'pants', botC: CLOTHC[9], shoes: '#2a2a2a', glasses: false, beard: false, mustache: false, cap: false, topi: false, lash: false, shawl: false, shawlHead: false, shawlC: '#ffffff' };
}
const CHAR_PRESETS = [];   // filled by src/data/characters.js

function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function fs(ctx, fill, lw) { ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = lw || 4; ctx.strokeStyle = INK; ctx.stroke(); }
function limb(ctx, x1, y1, x2, y2, w, col) {
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
  ctx.strokeStyle = INK; ctx.lineWidth = w + 6; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
}
function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
  r = clamp(Math.round(r + amt), 0, 255); g = clamp(Math.round(g + amt), 0, 255); b = clamp(Math.round(b + amt), 0, 255);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

function armAngles(pose, side, t, walking, ph, m) {
  const br = Math.sin(t * 2.2) * .03;
  if (walking) return [.12 + side * Math.sin(ph) * .5 * -1, .25];
  switch (pose) {
    case 'wave': if (side === 1) return [2.35, .35 + Math.sin(t * 10) * .55]; break;
    case 'point': if (side === 1) return [1.5, 0]; break;
    case 'cheer': return [2.85 + Math.sin(t * 8 + side) * .12, .1];
    case 'ask': return [.85, 1.25];
    case 'hips': return [.6, -1.15];
    case 'handsup': return [2.55 + Math.sin(t * 14 + side) * .08, .25];
    case 'cover': return [2.1, 2.35];
  }
  if (m > .2 && side === 1) return [.5 + Math.sin(t * 9) * .22, .95];
  return [.16 + br, .14];
}

function drawChar(ctx, c, o) {
  o = o || {};
  { const A = actByPose(o.pose); if (A) { if (A.view === 'front' || A.view === 'back') drawActionFront(ctx, c, A, o); else drawActionChar(ctx, c, A, o); return; } }
  if (o.walk && (o.pose || 'stand') === 'stand') { drawCharSide(ctx, c, o); return; }
  const t = o.t || 0, pose = o.pose || 'stand', expr = o.expr || 'neutral', m = clamp(o.mouth || 0, 0, 1), walk = !!o.walk;
  const bt = BODY[c.body] || BODY.normal, bw = bt.bw;
  /* walk phase follows the distance travelled, so feet do not slide on the ground */
  const ph = o.dist != null ? o.dist * Math.PI / (90 * bt.h * (o.sc || 1)) : t * 9, sw = Math.sin(ph);
  ctx.save(); ctx.scale(bt.h, bt.h); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (walk) ctx.rotate(.04);
  const RF = o.rigF, DG = Math.PI / 180; if (RF) { ctx.translate(RF.x || 0, RF.y || 0); ctx.rotate((RF.lean || 0) * DG); }
  if (pose === 'lie') { ctx.translate(0, -46); ctx.rotate(-Math.PI / 2); }
  if (expr === 'scared') ctx.translate(Math.sin(t * 45) * 2.2, 0);
  const bob = walk ? -Math.abs(Math.cos(ph)) * 6 : -Math.sin(t * 2.2) * 1.6 - (m > .2 ? Math.abs(Math.sin(t * 13)) * 2.5 : 0);
  ctx.translate(0, bob);
  const skin = c.skin, hipY = -108, legL = 108, hipX = 15 * bw;
  const headR = 50 * bt.hw, cy = -205 - headR * .92, rx = headR * .94, ry = headR;

  // back hair
  hairBack(ctx, c, cy, rx, ry);

  // legs
  const la = walk ? sw * .42 : 0;
  [[-1, la], [1, -la]].forEach(([sd, a0]) => {
    let a = a0; const rf = RF ? (sd > 0 ? [RF.tn, RF.kn] : [RF.tf, RF.kf]) : null; if (rf) a = rf[0] * DG * sd;
    const lift = rf ? Math.max(0, rf[1]) * .45 : walk ? Math.max(0, sd < 0 ? Math.cos(ph) : -Math.cos(ph)) * 14 : 0;
    const x1 = sd * hipX, x2 = x1 + Math.sin(a) * legL, y2 = hipY + Math.cos(a) * legL - lift;
    limb(ctx, x1, hipY, x2, y2, 22, c.bottom === 'pants' ? c.botC : skin);
    if (c.bottom === 'shorts') { limb(ctx, x1, hipY, x1 + (x2 - x1) * .42, hipY + (y2 - hipY) * .42, 24, c.botC); }
    ctx.beginPath(); ctx.ellipse(x2 + sd * 4, y2 - 2, 18, 9, 0, 0, Math.PI * 2); fs(ctx, c.shoes || '#2a2a2a', 3.5);
  });

  // lower cloth
  const sway = walk ? sw * 7 : 0;
  if (c.bottom === 'lungi') {
    ctx.beginPath(); ctx.moveTo(-26 * bw, -124); ctx.lineTo(26 * bw, -124); ctx.lineTo(38 * bw + sway, -28); ctx.quadraticCurveTo(sway, -18, -38 * bw + sway, -28); ctx.closePath();
    ctx.fillStyle = c.botC; ctx.fill();
    ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3;
    for (let x = -50; x <= 50; x += 14) { ctx.beginPath(); ctx.moveTo(x * bw, -130); ctx.lineTo(x * bw + sway * .5, -20); ctx.stroke(); }
    for (let y = -112; y < -20; y += 18) { ctx.beginPath(); ctx.moveTo(-50, y); ctx.lineTo(50, y); ctx.stroke(); }
    ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }

  // neck
  ctx.beginPath(); rr(ctx, -9, cy + ry * .8, 18, 30, 5); fs(ctx, skin, 3.5);

  // torso
  drawTorso(ctx, c, bw, sway);

  if (c.shawl) drawShawl(ctx, c, bw, sway);

  // arms
  const walking = walk && pose === 'stand';
  const sleeveCol = c.top === 'saree' ? c.col2 : c.topC;
  [-1, 1].forEach(sd => {
    let [a, bd] = armAngles(pose, sd, t, walking, ph, m);
    if (RF) { a = (sd > 0 ? RF.an : RF.fn) * DG; bd = (sd > 0 ? RF.ak : RF.fk) * DG; }
    const sx = sd * (30 * bw - 3), sy = -194, th2 = a + bd;
    let p1 = [sx + sd * Math.sin(a) * 44, sy + Math.cos(a) * 44], p2 = [p1[0] + sd * Math.sin(th2) * 42, p1[1] + Math.cos(th2) * 42];
    if (walking) {
      /* arms swing along the direction of travel, opposite to the legs */
      const sa = Math.sin(ph + (sd > 0 ? Math.PI : 0)) * -.6, ox = sd * 8;
      p1 = [sx + ox * .3 + Math.sin(sa) * 44, sy + Math.cos(sa) * 44]; p2 = [p1[0] + Math.sin(sa + .4) * 42, p1[1] + Math.cos(sa + .4) * 42];
    }
    ctx.strokeStyle = INK; ctx.lineWidth = 25;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    ctx.strokeStyle = skin; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.stroke();
    ctx.strokeStyle = sleeveCol; ctx.lineWidth = 19; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
    ctx.beginPath(); ctx.arc(p2[0], p2[1], 10.5, 0, Math.PI * 2); fs(ctx, skin, 3.5);
  });

  // head
  ctx.beginPath(); ctx.ellipse(-rx, cy + ry * .1, 8, 11, 0, 0, Math.PI * 2); fs(ctx, skin, 3.5);
  ctx.beginPath(); ctx.ellipse(rx, cy + ry * .1, 8, 11, 0, 0, Math.PI * 2); fs(ctx, skin, 3.5);
  ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); fs(ctx, skin, 4);
  if (o.back) {
    /* seen from behind: no face, the back of the head is covered by hair */
    if (c.hair !== 'bald' && c.hair !== 'none') { ctx.beginPath(); ctx.ellipse(0, cy, rx - 1, ry - 1, 0, 0, Math.PI * 2); ctx.fillStyle = c.hairC; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); }
    if (c.cap || c.topi) hairFront(ctx, c, cy, rx, ry);
  } else {
    drawFace(ctx, c, t, cy, rx, ry, expr, m, o.shape);
    hairFront(ctx, c, cy, rx, ry);
  }
  ctx.restore();
}

function drawTorso(ctx, c, bw, sway) {
  const W2 = 30 * bw, top = -210, col = c.topC, col2 = c.col2;
  if (c.top === 'kurta') {
    ctx.beginPath(); ctx.moveTo(-W2, top + 6); ctx.quadraticCurveTo(-W2, top, -W2 + 12, top); ctx.lineTo(W2 - 12, top); ctx.quadraticCurveTo(W2, top, W2, top + 6);
    ctx.lineTo(W2 + 9 * bw, -62); ctx.lineTo(-W2 - 9 * bw, -62); ctx.closePath(); fs(ctx, col);
    ctx.beginPath(); ctx.moveTo(0, top + 2); ctx.lineTo(0, -95); ctx.strokeStyle = col2; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = INK; for (let y = -185; y < -110; y += 26) { ctx.beginPath(); ctx.arc(0, y, 3, 0, 7); ctx.fill(); }
    ctx.beginPath(); ctx.moveTo(-9, top); ctx.lineTo(0, top + 14); ctx.lineTo(9, top); ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
  } else if (c.top === 'dress') {
    ctx.beginPath(); ctx.moveTo(-W2, top + 6); ctx.quadraticCurveTo(-W2, top, -W2 + 12, top); ctx.lineTo(W2 - 12, top); ctx.quadraticCurveTo(W2, top, W2, top + 6);
    ctx.lineTo(W2 - 2, -150); ctx.lineTo(W2 + 20 * bw + sway, -52); ctx.quadraticCurveTo(sway, -44, -W2 - 20 * bw + sway, -52); ctx.lineTo(-W2 + 2, -150); ctx.closePath(); fs(ctx, col);
    ctx.beginPath(); ctx.moveTo(-W2 + 2, -150); ctx.lineTo(W2 - 2, -150); ctx.strokeStyle = col2; ctx.lineWidth = 7; ctx.stroke();
  } else if (c.top === 'saree') {
    ctx.beginPath(); ctx.moveTo(-W2, top + 6); ctx.quadraticCurveTo(-W2, top, -W2 + 12, top); ctx.lineTo(W2 - 12, top); ctx.quadraticCurveTo(W2, top, W2, top + 6);
    ctx.lineTo(W2 + 4, -150); ctx.lineTo(W2 + 16 * bw + sway, -30); ctx.quadraticCurveTo(sway, -22, -W2 - 16 * bw + sway, -30); ctx.lineTo(-W2 - 4, -150); ctx.closePath();
    ctx.fillStyle = col; ctx.fill();
    ctx.save(); ctx.clip();
    ctx.fillStyle = col2; ctx.fillRect(-60, top, 120, 58);
    ctx.beginPath(); ctx.moveTo(-W2 - 4, top + 30); ctx.lineTo(-W2 + 16, top + 30); ctx.lineTo(W2 + 10, -90); ctx.lineTo(W2 - 22, -90); ctx.closePath(); ctx.fillStyle = shade(col === '#ffffff' ? '#cccccc' : col, -28); ctx.fill();
    ctx.fillStyle = col2; ctx.fillRect(-70, -44, 140, 8);
    ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  } else {
    ctx.beginPath(); rr(ctx, -W2, top, W2 * 2, 104, 16); fs(ctx, col);
    if (c.top === 'shirt') {
      ctx.beginPath(); ctx.moveTo(-11, top); ctx.lineTo(0, top + 16); ctx.lineTo(11, top); ctx.closePath(); fs(ctx, col2 === col ? '#ffffff' : col2, 3);
      ctx.beginPath(); ctx.moveTo(0, top + 16); ctx.lineTo(0, top + 98); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke();
      ctx.fillStyle = INK; for (let y = top + 34; y < top + 90; y += 22) { ctx.beginPath(); ctx.arc(5, y, 2.6, 0, 7); ctx.fill(); }
    } else {
      ctx.beginPath(); ctx.arc(0, top, 12, .1, Math.PI - .1); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
    }
  }
}

function hairBack(ctx, c, cy, rx, ry) {
  const h = c.hair, col = c.hairC;
  if (h === 'long') { rr(ctx, -rx * 1.14, cy - ry * .3, rx * 2.28, ry * 2.5, 34); fs(ctx, col); }
  else if (h === 'bun') { ctx.beginPath(); ctx.arc(0, cy - ry * 1.08, ry * .36, 0, 7); fs(ctx, col); }
  else if (h === 'pigtails') { [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(sd * rx * 1.18, cy + ry * .3, ry * .22, ry * .42, sd * .25, 0, 7); fs(ctx, col); }); }
  else if (h === 'curly') { for (let a = -170; a <= -10; a += 22) { const r = a * Math.PI / 180; ctx.beginPath(); ctx.arc(Math.cos(r) * rx * 1.02, cy + Math.sin(r) * ry * .98, ry * .27, 0, 7); fs(ctx, col, 3.5); } }
  else if (h === 'spiky') {
    for (let i = 0; i < 5; i++) {
      const a1 = (-165 + i * 30) * Math.PI / 180, a2 = a1 + .5, am = (a1 + a2) / 2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a1) * rx * .98, cy + Math.sin(a1) * ry * .98); ctx.lineTo(Math.cos(am) * rx * 1.5, cy + Math.sin(am) * ry * 1.5); ctx.lineTo(Math.cos(a2) * rx * .98, cy + Math.sin(a2) * ry * .98); ctx.closePath(); fs(ctx, col, 3.5);
    }
  }
}
function hairFront(ctx, c, cy, rx, ry) {
  const h = c.hair, col = c.hairC;
  if (h !== 'bald' && h !== 'hijab') {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
    const sx = h === 'side' ? rx * .22 : 0, lowCover = h === 'long' || h === 'pigtails' ? .02 : 0;
    ctx.beginPath(); ctx.ellipse(sx, cy - ry * 1.12, rx * 1.3, ry * (.72 + lowCover), h === 'side' ? .12 : 0, 0, Math.PI * 2);
    ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    if (h === 'long') { [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(sd * rx * 1.0, cy, rx * .22, ry * .95, 0, 0, 7); ctx.fill(); }); }
    ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
  if (h === 'hijab') {
    ctx.beginPath(); ctx.ellipse(0, cy, rx * 1.2, ry * 1.16, 0, Math.PI, 0); ctx.lineTo(rx * 1.3, cy + ry * 1.7); ctx.quadraticCurveTo(0, cy + ry * 1.95, -rx * 1.3, cy + ry * 1.7); ctx.closePath();
    ctx.ellipse(0, cy + ry * .08, rx * .8, ry * .8, 0, 0, Math.PI * 2, true);
    ctx.fillStyle = col; ctx.fill('evenodd'); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
  if (c.cap) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx * 1.04, ry * 1.04, 0, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); ctx.ellipse(0, cy - ry * 1.02, rx * 1.4, ry * .78, 0, 0, Math.PI * 2); ctx.fillStyle = c.col2; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    rr(ctx, -rx * 1.0, cy - ry * .28, rx * 2.1, 11, 5); fs(ctx, shade(c.col2, -35), 3.5);
  }
  if (c.topi) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx * 1.02, ry * 1.02, 0, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); ctx.ellipse(0, cy - ry * 1.0, rx * 1.12, ry * .72, 0, 0, Math.PI * 2); ctx.fillStyle = '#f4f1e8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,40,40,.35)'; ctx.lineWidth = 2; for (let x = -rx; x <= rx; x += 12) { ctx.beginPath(); ctx.moveTo(x, cy - ry * 1.6); ctx.lineTo(x * 1.05, cy - ry * .34); ctx.stroke(); }
    ctx.restore();
  }
  if (c.shawlHead) {
    const sc = c.shawlC || '#ffffff', W = 30;
    ctx.beginPath(); ctx.ellipse(0, cy - 2, rx + 13, ry + 11, 0, Math.PI, 0); ctx.lineTo(rx + 16, cy + ry * 1.25); ctx.quadraticCurveTo(rx + 6, cy + ry * 1.35, rx * .7, cy + ry * 1.2); ctx.lineTo(-rx * .7, cy + ry * 1.2); ctx.quadraticCurveTo(-rx - 6, cy + ry * 1.35, -rx - 16, cy + ry * 1.25); ctx.closePath();
    ctx.moveTo(rx * .84, cy + ry * .1); ctx.ellipse(0, cy + ry * .1, rx * .84, ry * .92, 0, 0, Math.PI * 2, true);
    ctx.fillStyle = sc; ctx.fill('evenodd'); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
}

function drawShawl(ctx, c, bw, sway) {
  /* chador / shawl: drapes over both shoulders and hangs down the front */
  const W2 = 30 * bw, top = -212, sc = c.shawlC || '#ffffff';
  ctx.beginPath(); ctx.moveTo(-W2 - 10, top + 10); ctx.quadraticCurveTo(0, top - 14, W2 + 10, top + 10);
  ctx.lineTo(W2 + 20, -100); ctx.quadraticCurveTo(W2 + 14 + sway, -78, W2 + 4 + sway, -72); ctx.lineTo(-W2 - 4 + sway, -72); ctx.quadraticCurveTo(-W2 - 14 + sway, -78, -W2 - 20, -100); ctx.closePath();
  fs(ctx, sc, 4);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 3; [-W2 * .5, 0, W2 * .5].forEach(x => { ctx.beginPath(); ctx.moveTo(x, top + 8); ctx.quadraticCurveTo(x + 4 + sway * .3, -150, x + sway * .5, -78); ctx.stroke(); });
  ctx.beginPath(); ctx.moveTo(-W2 - 18, -96); ctx.quadraticCurveTo(0 + sway, -64, W2 + 18, -96); ctx.strokeStyle = c.col2; ctx.lineWidth = 6; ctx.stroke();
}

function drawFace(ctx, c, t, cy, rx, ry, expr, m, shape) {
  const ex = rx * .4, ey = cy + ry * .02, blink = (t % 3.3) < .12 || expr === 'sleep' || expr === 'cry', k = expr === 'surprised' ? 1.25 : expr === 'scared' ? 1.3 : expr === 'angry' ? .86 : 1;
  // cheeks
  if (expr === 'happy' || expr === 'laugh') { ctx.fillStyle = 'rgba(232,90,110,.33)'; [-1, 1].forEach(sd => { ctx.beginPath(); ctx.arc(sd * ex * 1.45, ey + ry * .4, 9, 0, 7); ctx.fill(); }); }
  // eyes
  [-1, 1].forEach(sd => {
    const x = sd * ex;
    if (expr === 'laugh' || blink) {
      ctx.beginPath(); if (expr === 'laugh' && !blink) { ctx.moveTo(x - 10, ey + 4); ctx.quadraticCurveTo(x, ey - 10, x + 10, ey + 4); } else { ctx.moveTo(x - 9, ey + 1); ctx.quadraticCurveTo(x, ey + 6, x + 9, ey + 1); }
      ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.stroke();
    } else if (c.eyes === 'dot') {
      ctx.beginPath(); ctx.ellipse(x, ey, 5.6 * k, 7.2 * k, 0, 0, 7); ctx.fillStyle = INK; ctx.fill();
    } else {
      const big = c.eyes === 'big', wr = (big ? 13 : 10) * k, hr = (big ? 15 : 12) * k;
      ctx.beginPath(); ctx.ellipse(x, ey, wr, hr, 0, 0, 7); fs(ctx, '#ffffff', 3);
      ctx.beginPath(); ctx.ellipse(x, ey + 1, (big ? 8 : 5.6) * k, (big ? 9 : 6.8) * k, 0, 0, 7); ctx.fillStyle = INK; ctx.fill();
      ctx.beginPath(); ctx.arc(x - 2.2, ey - 2.5, big ? 2.8 : 2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill();
    }
    if (c.lash) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x + sd * 10, ey - 6); ctx.lineTo(x + sd * 17, ey - 11); ctx.moveTo(x + sd * 11, ey - 1); ctx.lineTo(x + sd * 18, ey - 3); ctx.stroke(); }
  });
  // brows
  const yb = ey - ry * .3, bc = c.hair === 'bald' ? '#3a2a20' : (c.hair === 'hijab' ? INK : c.hairC);
  const bd = { neutral: [0, 1], happy: [-4, -3], laugh: [-6, -5], sad: [-6, 3], angry: [4, -4], surprised: [-11, -11], scared: [-11, 1], sleep: [0, 3], cry: [-6, 3] }[expr] || [0, 1];
  ctx.strokeStyle = bc; ctx.lineWidth = 4.4;
  [-1, 1].forEach(sd => {
    const xi = sd * ex * .35, xo = sd * ex * 1.5, yi = yb + bd[0], yo = yb + bd[1];
    ctx.beginPath(); ctx.moveTo(xi, yi); ctx.quadraticCurveTo((xi + xo) / 2, Math.min(yi, yo) - 4, xo, yo); ctx.stroke();
  });
  // nose
  ctx.strokeStyle = 'rgba(42,29,23,.6)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, cy + ry * .3, 4.5, .25, Math.PI - .25); ctx.stroke();
  // beard + mouth
  const my = cy + ry * .58;
  if (c.beard) {
    ctx.beginPath(); ctx.ellipse(0, cy, rx * 1.02, ry * 1.05, 0, 0, Math.PI); ctx.ellipse(0, cy + ry * .22, rx * .72, ry * .62, 0, Math.PI, 0, true);
    ctx.fillStyle = c.hairC; ctx.fill('evenodd'); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke();
  }
  drawMouth(ctx, my, expr, m, c.lash, c.beard, c.skin, shape);
  if (c.mustache) {
    ctx.fillStyle = c.hairC; ctx.strokeStyle = INK; ctx.lineWidth = 3;
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.moveTo(0, my - 15); ctx.quadraticCurveTo(sd * 12, my - 24, sd * 26, my - 12); ctx.quadraticCurveTo(sd * 12, my - 14, 0, my - 9); ctx.closePath(); ctx.fill(); ctx.stroke(); });
  }
  if (expr === 'cry') { [-1, 1].forEach(sd => { for (let k = 0; k < 2; k++) { const u = ((t * 1.3 + k * .5 + (sd > 0 ? .25 : 0)) % 1), x = sd * ex + sd * 3, y0 = ey + 13; ctx.globalAlpha = 1 - u; ctx.fillStyle = '#8fd3ff'; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(x, y0 + u * ry * .9, 4.2, 6, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1; } }); }
  if (expr === 'sleep') { ctx.fillStyle = INK; ctx.textAlign = 'center'; for (let k = 0; k < 3; k++) { const u = ((t * .5 + k / 3) % 1); ctx.globalAlpha = 1 - u; ctx.font = '700 ' + (18 + k * 6) + 'px sans-serif'; ctx.fillText('z', rx * .9 + u * 34 + k * 6, cy - ry * .5 - u * 50); } ctx.globalAlpha = 1; }
  if (expr === 'scared') { ctx.fillStyle = '#8fd3ff'; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(rx * .74, cy - ry * .62); ctx.quadraticCurveTo(rx * .74 + 9, cy - ry * .42, rx * .74, cy - ry * .34); ctx.quadraticCurveTo(rx * .74 - 9, cy - ry * .42, rx * .74, cy - ry * .62); ctx.fill(); ctx.stroke(); }
  if (c.glasses) {
    ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.fillStyle = 'rgba(200,230,255,.28)';
    [-1, 1].forEach(sd => { ctx.beginPath(); ctx.ellipse(sd * ex, ey, 17, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); });
    ctx.beginPath(); ctx.moveTo(-ex + 17, ey - 2); ctx.lineTo(ex - 17, ey - 2); ctx.stroke();
  }
}

function drawMouth(ctx, y, expr, m, lips, beard, skin, shape) {
  if (expr === 'cry') { expr = 'sad'; m = 0; } else if (expr === 'sleep') { expr = 'neutral'; m = 0; }
  const sh = shape == null ? .5 : shape;
  if (beard) { ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(0, y + 2, 18, 11, 0, 0, 7); ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 3.6;
  if (m > .06 || expr === 'laugh' || expr === 'surprised') {
    let w = 13 + m * 3 + (expr === 'laugh' ? 7 : 0), h = 3 + m * 15;
    if (expr === 'surprised' && m < .25) { w = 7.5; h = 10; }
    if (expr === 'laugh') h = Math.max(h, 12);
    w *= lerp(.72, 1.3, sh); h *= lerp(1.25, .8, sh);
    ctx.beginPath(); ctx.ellipse(0, y + h * .35, w, h, 0, 0, 7); ctx.fillStyle = '#5b1a20'; ctx.fill(); ctx.stroke();
    ctx.save(); ctx.clip(); ctx.fillStyle = '#e8737f'; ctx.beginPath(); ctx.ellipse(0, y + h * 1.15, w * .62, h * .6, 0, 0, 7); ctx.fill(); ctx.restore();
    return;
  }
  if (lips) ctx.strokeStyle = '#b23a52', ctx.lineWidth = 5;
  ctx.beginPath();
  if (expr === 'happy') { ctx.moveTo(-15, y - 3); ctx.quadraticCurveTo(0, y + 15, 15, y - 3); }
  else if (expr === 'sad') { ctx.moveTo(-11, y + 6); ctx.quadraticCurveTo(0, y - 7, 11, y + 6); }
  else if (expr === 'angry') { ctx.moveTo(-10, y + 4); ctx.quadraticCurveTo(0, y - 3, 10, y + 4); }
  else if (expr === 'scared') { ctx.moveTo(-14, y + 1); for (let i = 1; i <= 6; i++) ctx.lineTo(-14 + i * 4.7, y + (i % 2 ? 6 : 0)); }
  else { ctx.moveTo(-9, y); ctx.quadraticCurveTo(0, y + 3, 9, y); }
  ctx.stroke();
}
