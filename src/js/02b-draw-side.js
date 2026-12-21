/* ===== Side-view (profile) character, used while walking. Faces +x; the stage flips it for the other direction. ===== */
function limbPoly(ctx, pts, w, col) {
  ctx.beginPath(); pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]));
  ctx.strokeStyle = INK; ctx.lineWidth = w + 6; ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
}
function drawCharSide(ctx, c, o) {
  const t = o.t || 0, m = clamp(o.mouth || 0, 0, 1), expr = o.expr || 'neutral';
  const bt = BODY[c.body] || BODY.normal, bw = bt.bw;
  const amp = o.run ? .8 : .5, ph = o.dist != null ? o.dist * Math.PI / (216 * Math.sin(amp) * .88 * bt.h * (o.sc || 1)) : t * 9;
  const sw = Math.sin(ph), cs = Math.cos(ph), aN = o.rig ? 0 : sw * amp, legL = 108, skin = c.skin, dark = shade(skin, -26);
  const hipY = -legL * Math.cos(aN), dy = hipY + 108, sway = o.rig ? 0 : sw * 5; const RG = o.rig, DG = Math.PI / 180;
  const pantsCol = c.bottom === 'pants' ? c.botC : skin;
  ctx.save(); if (RG) ctx.translate(RG.x || 0, RG.y || 0); ctx.scale(bt.h, bt.h); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (expr === 'scared') ctx.translate(Math.sin(t * 45) * 2.2, 0);

  /* legs: far leg first, near leg second */
  const leg = (a, far) => {
    const fwd = a === aN ? cs : -cs;            // positive while this leg swings forward
    const up = Math.max(0, fwd) * 13;
    const fx = Math.sin(a) * legL, fy = hipY + Math.cos(a) * legL - up, kx = fx / 2 + 7 + Math.max(0, fwd) * 6, ky = (hipY + fy) / 2;
    const col = far ? shade(pantsCol, -24) : pantsCol;
    limbPoly(ctx, [[0, hipY], [kx, ky], [fx, fy]], 22, col);
    if (c.bottom === 'shorts') limbPoly(ctx, [[0, hipY], [kx * .9, hipY + (ky - hipY) * .95]], 24, far ? shade(c.botC, -24) : c.botC);
    ctx.beginPath(); ctx.ellipse(fx + 10, fy - 2, 19, 9, 0, 0, Math.PI * 2); fs(ctx, far ? shade(c.shoes || '#2a2a2a', -14) : (c.shoes || '#2a2a2a'), 3.5);
  };
  const rleg = (th, kb, far) => {
    th *= DG; const kx = Math.sin(th) * 54, ky = hipY + Math.cos(th) * 54, sh = th - kb * DG, fx = kx + Math.sin(sh) * 54, fy = ky + Math.cos(sh) * 54;
    const col = far ? shade(pantsCol, -24) : pantsCol;
    limbPoly(ctx, [[0, hipY], [kx, ky], [fx, fy]], 22, col);
    if (c.bottom === 'shorts') limbPoly(ctx, [[0, hipY], [kx * .9, hipY + (ky - hipY) * .95]], 24, far ? shade(c.botC, -24) : c.botC);
    ctx.beginPath(); ctx.ellipse(fx + 10, fy - 2, 19, 9, 0, 0, Math.PI * 2); fs(ctx, far ? shade(c.shoes || '#2a2a2a', -14) : (c.shoes || '#2a2a2a'), 3.5);
  };
  if (RG) { rleg(RG.tf, RG.kf, true); rleg(RG.tn, RG.kn, false); } else { leg(-aN, true); leg(aN, false); }

  /* lower cloth */
  if (c.bottom === 'lungi') {
    const tw = 24 * bw; ctx.beginPath(); ctx.moveTo(-tw, hipY - 16); ctx.lineTo(tw, hipY - 16); ctx.lineTo(tw * 1.45 + sway, -28); ctx.quadraticCurveTo(sway, -18, -tw * 1.45 + sway, -28); ctx.closePath();
    ctx.fillStyle = c.botC; ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3;
    for (let x = -60; x <= 60; x += 14) { ctx.beginPath(); ctx.moveTo(x * bw, -130); ctx.lineTo(x * bw + sway * .5, -20); ctx.stroke(); }
    for (let y = -112; y < -20; y += 18) { ctx.beginPath(); ctx.moveTo(-60, y); ctx.lineTo(60, y); ctx.stroke(); }
    ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }

  /* upper body, lowered and leaned with the stride */
  ctx.translate(0, dy); ctx.translate(0, -108); ctx.rotate(RG ? (RG.lean || 0) * DG : (o.run ? .16 : .05)); ctx.translate(0, 108);
  const top = -210, tw = 21 * bw + 5, armCol = c.top === 'saree' ? c.col2 : c.topC;
  const arm = (s, far) => {
    const sx = 0, sy = -194; if (RG) s = (far ? RG.fn : RG.an) * DG; const p1 = [sx + Math.sin(s) * 44, sy + Math.cos(s) * 44], s2 = RG ? s + (far ? RG.fk : RG.ak) * DG : s + .45 + Math.max(0, Math.sin(s)) * .35, p2 = [p1[0] + Math.sin(s2) * 42, p1[1] + Math.cos(s2) * 42];
    limbPoly(ctx, [[sx, sy], p1, p2], 17, far ? shade(skin, -26) : skin);
    limbPoly(ctx, [[sx, sy], p1], 19, far ? shade(armCol, -26) : armCol);
    ctx.beginPath(); ctx.arc(p2[0], p2[1], 10.5, 0, Math.PI * 2); fs(ctx, far ? dark : skin, 3.5);
  };
  arm(aN * (o.run ? 1.1 : 1.25), true);

  /* torso and clothes */
  if (c.top === 'kurta') {
    ctx.beginPath(); ctx.moveTo(-tw, top + 6); ctx.quadraticCurveTo(-tw, top, -tw + 12, top); ctx.lineTo(tw - 12, top); ctx.quadraticCurveTo(tw, top, tw, top + 6); ctx.lineTo(tw + 10 + sway * .4, -62); ctx.lineTo(-tw - 8 + sway * .4, -62); ctx.closePath(); fs(ctx, c.topC);
    ctx.beginPath(); ctx.moveTo(tw - 4, top + 4); ctx.lineTo(tw + 6 + sway * .4, -64); ctx.strokeStyle = c.col2; ctx.lineWidth = 6; ctx.stroke();
  } else if (c.top === 'dress') {
    ctx.beginPath(); ctx.moveTo(-tw, top + 6); ctx.quadraticCurveTo(-tw, top, -tw + 12, top); ctx.lineTo(tw - 12, top); ctx.quadraticCurveTo(tw, top, tw, top + 6); ctx.lineTo(tw - 2, -150); ctx.lineTo(tw + 22 + sway, -52); ctx.quadraticCurveTo(sway, -44, -tw - 18 + sway, -52); ctx.lineTo(-tw + 2, -150); ctx.closePath(); fs(ctx, c.topC);
    ctx.beginPath(); ctx.moveTo(-tw + 2, -150); ctx.lineTo(tw - 2, -150); ctx.strokeStyle = c.col2; ctx.lineWidth = 7; ctx.stroke();
  } else if (c.top === 'saree') {
    ctx.beginPath(); ctx.moveTo(-tw, top + 6); ctx.quadraticCurveTo(-tw, top, -tw + 12, top); ctx.lineTo(tw - 12, top); ctx.quadraticCurveTo(tw, top, tw, top + 6); ctx.lineTo(tw + 4, -150); ctx.lineTo(tw + 20 + sway, -30); ctx.quadraticCurveTo(sway, -22, -tw - 18 + sway, -30); ctx.lineTo(-tw - 4, -150); ctx.closePath();
    ctx.fillStyle = c.topC; ctx.fill(); ctx.save(); ctx.clip(); ctx.fillStyle = c.col2; ctx.fillRect(-70, top, 140, 58);
    ctx.beginPath(); ctx.moveTo(-tw - 4, top + 30); ctx.lineTo(-tw + 18, top + 30); ctx.lineTo(tw + 12, -90); ctx.lineTo(tw - 20, -90); ctx.closePath(); ctx.fillStyle = shade(c.topC === '#ffffff' ? '#cccccc' : c.topC, -28); ctx.fill();
    ctx.fillStyle = c.col2; ctx.fillRect(-70, -44, 140, 8); ctx.restore(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  } else {
    ctx.beginPath(); rr(ctx, -tw, top, tw * 2, 104, 16); fs(ctx, c.topC);
    if (c.top === 'shirt') { ctx.beginPath(); ctx.moveTo(tw - 4, top); ctx.lineTo(tw - 18, top + 12); ctx.lineTo(tw - 2, top + 18); ctx.closePath(); fs(ctx, c.col2 === c.topC ? '#ffffff' : c.col2, 3); ctx.beginPath(); ctx.moveTo(tw - 3, top + 18); ctx.lineTo(tw - 3, top + 98); ctx.lineWidth = 3; ctx.strokeStyle = INK; ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(2, top, 11, .1, Math.PI - .1); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); }
  }

  if (c.shawl) { ctx.beginPath(); ctx.moveTo(-tw - 12, top + 10); ctx.quadraticCurveTo(0, top - 14, tw + 8, top + 10); ctx.lineTo(tw + 14, -100); ctx.quadraticCurveTo(tw + 8 + sway, -76, tw + sway, -72); ctx.lineTo(-tw - 12 + sway, -72); ctx.closePath(); fs(ctx, c.shawlC || '#ffffff', 4); ctx.beginPath(); ctx.moveTo(-tw - 12, -96); ctx.lineTo(tw + 14, -98); ctx.strokeStyle = c.col2; ctx.lineWidth = 6; ctx.stroke(); }
  /* neck + near arm */
  const headR = 50 * bt.hw, cy = -205 - headR * .92, rx = headR * .9, ry = headR;
  ctx.beginPath(); rr(ctx, -8, cy + ry * .8, 18, 30, 5); fs(ctx, skin, 3.5);
  arm(-aN * (o.run ? 1.1 : 1.25), false);

  /* hair behind the head */
  const h = c.hair, hc = c.hairC;
  if (h === 'long') { rr(ctx, -rx * 1.25, cy - ry * .45, rx * 1.2, ry * 2.4, 30); fs(ctx, hc); }
  else if (h === 'bun') { ctx.beginPath(); ctx.arc(-rx * .6, cy - ry * 1.02, ry * .34, 0, 7); fs(ctx, hc); }
  else if (h === 'pigtails') { ctx.beginPath(); ctx.ellipse(-rx * 1.1 + sw * 5, cy + ry * .35, ry * .2, ry * .44, .35, 0, 7); fs(ctx, hc); }
  else if (h === 'curly') { for (let a = -190; a <= -20; a += 24) { const r = a * Math.PI / 180; ctx.beginPath(); ctx.arc(Math.cos(r) * rx * 1.02 - rx * .15, cy + Math.sin(r) * ry * .98, ry * .27, 0, 7); fs(ctx, hc, 3.5); } }
  else if (h === 'spiky') { for (let i = 0; i < 5; i++) { const a1 = (-195 + i * 30) * Math.PI / 180, a2 = a1 + .5, am = (a1 + a2) / 2; ctx.beginPath(); ctx.moveTo(Math.cos(a1) * rx * .98, cy + Math.sin(a1) * ry * .98); ctx.lineTo(Math.cos(am) * rx * 1.5, cy + Math.sin(am) * ry * 1.5); ctx.lineTo(Math.cos(a2) * rx * .98, cy + Math.sin(a2) * ry * .98); ctx.closePath(); fs(ctx, hc, 3.5); } }
  else if (h === 'hijab') { ctx.beginPath(); ctx.moveTo(-rx * 1.25, cy - ry * .2); ctx.quadraticCurveTo(-rx * 1.6, cy + ry * 1.4, -rx * .6, cy + ry * 1.9); ctx.lineTo(rx * .45, cy + ry * 1.5); ctx.lineTo(0, cy + ry * .3); ctx.closePath(); fs(ctx, hc); }

  /* head in profile */
  ctx.beginPath(); ctx.ellipse(-rx * .18, cy + ry * .1, 8, 11, 0, 0, Math.PI * 2); fs(ctx, dark, 3);
  ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); fs(ctx, skin, 4);
  ctx.beginPath(); ctx.ellipse(rx - 2, cy + ry * .26, 8, 9, 0, 0, Math.PI * 2); fs(ctx, skin, 3.5);
  ctx.beginPath(); ctx.ellipse(-rx * .12, cy + ry * .12, 7.5, 10, 0, 0, Math.PI * 2); fs(ctx, skin, 3);

  /* hair on top */
  if (h !== 'bald' && h !== 'hijab') {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = hc; ctx.lineWidth = 4; ctx.strokeStyle = INK;
    ctx.beginPath(); ctx.ellipse(-rx * .22, cy - ry * 1.05, rx * 1.25, ry * .76, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-rx * .72, cy + ry * .05, rx * .5, ry * .78, 0, 0, Math.PI * 2); ctx.fill();
    if (h === 'side') { ctx.beginPath(); ctx.ellipse(rx * .35, cy - ry * .78, rx * .6, ry * .26, .15, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.restore(); ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
  if (h === 'hijab') {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); ctx.ellipse(-rx * .3, cy - ry * .15, rx * 1.05, ry * 1.2, 0, 0, Math.PI * 2); fs(ctx, hc); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }
  if (c.cap) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx * 1.04, ry * 1.04, 0, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); ctx.ellipse(-rx * .1, cy - ry * 1.0, rx * 1.3, ry * .78, 0, 0, Math.PI * 2); ctx.fillStyle = c.col2; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore();
    rr(ctx, rx * .15, cy - ry * .3, rx * 1.15, 10, 5); fs(ctx, shade(c.col2, -35), 3.5);
  }
  if (c.topi) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx * 1.02, ry * 1.02, 0, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); ctx.ellipse(-rx * .08, cy - ry * 1.0, rx * 1.1, ry * .72, 0, 0, Math.PI * 2); ctx.fillStyle = '#f4f1e8'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
    ctx.strokeStyle = 'rgba(40,40,40,.35)'; ctx.lineWidth = 2; for (let x = -rx; x <= rx; x += 12) { ctx.beginPath(); ctx.moveTo(x, cy - ry * 1.6); ctx.lineTo(x * 1.05, cy - ry * .34); ctx.stroke(); } ctx.restore();
  }

  if (c.shawlHead) {
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx * 1.03, ry * 1.03, 0, 0, Math.PI * 2); ctx.clip();
    ctx.beginPath(); ctx.ellipse(-rx * .42, cy - ry * .12, rx * 1.12, ry * 1.25, 0, 0, Math.PI * 2); fs(ctx, c.shawlC || '#ffffff', 4); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-rx * 1.2, cy - ry * .3); ctx.quadraticCurveTo(-rx * 1.5, cy + ry * 1.5, -rx * .5, cy + ry * 1.75); ctx.lineTo(rx * .2, cy + ry * 1.45); ctx.lineTo(-rx * .1, cy + ry * .5); ctx.closePath(); fs(ctx, c.shawlC || '#ffffff', 4);
    ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, Math.PI * 2); ctx.lineWidth = 4; ctx.strokeStyle = INK; ctx.stroke();
  }

  /* face: one eye, brow, nose already drawn, mouth at the front */
  const ex = rx * .5, ey = cy + ry * .02, blink = (t % 3.3) < .12, k = expr === 'surprised' ? 1.2 : expr === 'scared' ? 1.3 : expr === 'angry' ? .86 : 1;
  if (expr === 'happy' || expr === 'laugh') { ctx.fillStyle = 'rgba(232,90,110,.33)'; ctx.beginPath(); ctx.arc(ex * .8, ey + ry * .42, 9, 0, 7); ctx.fill(); }
  if (expr === 'laugh' || blink) { ctx.beginPath(); if (expr === 'laugh' && !blink) { ctx.moveTo(ex - 9, ey + 4); ctx.quadraticCurveTo(ex, ey - 9, ex + 9, ey + 4); } else { ctx.moveTo(ex - 8, ey + 1); ctx.quadraticCurveTo(ex, ey + 6, ex + 8, ey + 1); } ctx.strokeStyle = INK; ctx.lineWidth = 3.6; ctx.stroke(); }
  else if (c.eyes === 'dot') { ctx.beginPath(); ctx.ellipse(ex + 2, ey, 5.4 * k, 7 * k, 0, 0, 7); ctx.fillStyle = INK; ctx.fill(); }
  else { const big = c.eyes === 'big'; ctx.beginPath(); ctx.ellipse(ex, ey, (big ? 11 : 8.5) * k, (big ? 14 : 11) * k, 0, 0, 7); fs(ctx, '#fff', 3); ctx.beginPath(); ctx.ellipse(ex + 3, ey + 1, (big ? 6.5 : 4.8) * k, (big ? 8.5 : 6.5) * k, 0, 0, 7); ctx.fillStyle = INK; ctx.fill(); ctx.beginPath(); ctx.arc(ex + 1.6, ey - 2.4, 2, 0, 7); ctx.fillStyle = '#fff'; ctx.fill(); }
  if (!blink && expr !== 'laugh' && (expr === 'angry' || expr === 'sad')) { ctx.strokeStyle = INK; ctx.lineWidth = 4.5; ctx.beginPath(); if (expr === 'angry') { ctx.moveTo(ex - 11, ey - 10); ctx.lineTo(ex + 11, ey - 2); } else { ctx.moveTo(ex - 11, ey - 3); ctx.lineTo(ex + 10, ey - 11); } ctx.stroke(); }
  if (c.lash) { ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(ex + 9, ey - 6); ctx.lineTo(ex + 16, ey - 11); ctx.moveTo(ex + 10, ey - 1); ctx.lineTo(ex + 17, ey - 3); ctx.stroke(); }
  const bd = { neutral: [0, 1], happy: [-4, -3], laugh: [-6, -5], sad: [-6, 3], angry: [4, -4], surprised: [-11, -11], scared: [-11, 1] }[expr] || [0, 1], yb = ey - ry * .3;
  ctx.strokeStyle = h === 'bald' ? '#3a2a20' : (h === 'hijab' ? INK : hc); ctx.lineWidth = 4.4; ctx.beginPath(); ctx.moveTo(ex - 11, yb + bd[0]); ctx.quadraticCurveTo(ex, Math.min(yb + bd[0], yb + bd[1]) - 4, ex + 12, yb + bd[1]); ctx.stroke();
  const my = cy + ry * .6;
  if (c.beard) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx * 1.01, ry * 1.02, 0, 0, Math.PI * 2); ctx.clip(); ctx.beginPath(); ctx.ellipse(rx * .3, cy + ry * .78, rx * .72, ry * .5, 0, 0, Math.PI * 2); ctx.fillStyle = hc; ctx.fill(); ctx.lineWidth = 3.5; ctx.strokeStyle = INK; ctx.stroke(); ctx.restore(); ctx.fillStyle = skin; ctx.beginPath(); ctx.ellipse(rx * .62, my + 1, 12, 9, 0, 0, 7); ctx.fill(); }
  ctx.save(); ctx.translate(rx * .58, 0); ctx.scale(.62, .62); drawMouth(ctx, my / .62, expr, m, c.lash, false, skin, o.shape); ctx.restore();
  if (c.mustache) { ctx.fillStyle = hc; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(rx * .96, my - 13); ctx.quadraticCurveTo(rx * .75, my - 22, rx * .42, my - 12); ctx.quadraticCurveTo(rx * .75, my - 12, rx * .96, my - 7); ctx.closePath(); ctx.fill(); ctx.stroke(); }
  if (c.glasses) { ctx.strokeStyle = INK; ctx.lineWidth = 3.4; ctx.fillStyle = 'rgba(200,230,255,.28)'; ctx.beginPath(); ctx.ellipse(ex, ey, 16, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(ex - 16, ey - 2); ctx.lineTo(-rx * .1, ey - 4); ctx.stroke(); }
  ctx.restore();
}
