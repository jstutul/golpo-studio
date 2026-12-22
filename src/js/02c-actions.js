/* ===== Actions: reusable body animations (ride a bike, kick a ball, walk with an umbrella, ...) =====
   An action is a pose that moves. Every action shows up in the "Pose from here on" list of any character,
   so you can make it once and give it to any character.
   Angles are in degrees. 0 = hanging straight down, positive = towards the way the character faces.
   Parameters:  an/ak  near arm: shoulder angle / elbow bend      fn/fk  far arm
                tn/kn  near leg: thigh angle / knee bend           tf/kf  far leg
                lean   body leans forward     x, y  move the whole body (y negative = up)
   Define an action either with keys:  keys:[{t:0, an:..., ...}, {t:.4, ...}]  (the pose between keys is smooth)
   or with code:  fn: t => ({ an: ..., kn: ... }). Props can be held or placed:  props:[{key:'umbrella', attach:'hn', x:0, y:0}]
   attach: hn near hand, hf far hand, fn near foot, ff far foot, or leave out to place it next to the body. */
const BACTS = [], BPAIRS = [];
const ACT_DEF = { an: 5, ak: 8, fn: 5, fk: 8, tn: 0, kn: 0, tf: 0, kf: 0, lean: 0, x: 0, y: 0 };
const ACT_FIELDS = Object.keys(ACT_DEF);
const ACT_NAMES = { an: 'Near arm: shoulder', ak: 'Near arm: elbow', fn: 'Far arm: shoulder', fk: 'Far arm: elbow', tn: 'Near leg: thigh', kn: 'Near leg: knee', tf: 'Far leg: thigh', kf: 'Far leg: knee', lean: 'Body lean', x: 'Body forward/back', y: 'Body up/down' };
const ACT_RANGE = { an: [-60, 180], ak: [-20, 150], fn: [-60, 180], fk: [-20, 150], tn: [-70, 110], kn: [0, 150], tf: [-70, 110], kf: [0, 150], lean: [-40, 50], x: [-80, 80], y: [-80, 80] };

function actPoseId(a) { return 'act_' + a.id; }
function actByPose(p) { return typeof p === 'string' && p.startsWith('act_') ? BACTS.find(a => actPoseId(a) === p) || null : null; }
function registerAction(a) {
  const i = BACTS.findIndex(x => x.id === a.id); if (i >= 0) BACTS[i] = a; else BACTS.push(a);
  POSES[actPoseId(a)] = a.name;
}
function BACTS_ADD() { Array.prototype.slice.call(arguments).forEach(registerAction); }

function actTime(a, pt) { const d = a.dur || 1; return a.loop === false ? clamp(pt, 0, d) : (((pt % d) + d) % d); }
function actInterp(keys, t, dur, loop, fields, defs) {
  const ks = keys.slice().sort((x, y) => x.t - y.t); if (!ks.length) return {};
  const g = (k, f) => k[f] != null ? k[f] : (defs[f] != null ? defs[f] : 0);
  let a, b; const first = ks[0], last = ks[ks.length - 1];
  if (ks.length === 1) { a = b = first; }
  else if (t <= first.t) { if (loop) { a = { ...last, t: last.t - dur }; b = first; } else a = b = first; }
  else if (t >= last.t) { if (loop) { a = last; b = { ...first, t: first.t + dur }; } else a = b = last; }
  else for (let i = 0; i < ks.length - 1; i++) if (t >= ks[i].t && t <= ks[i + 1].t) { a = ks[i]; b = ks[i + 1]; break; }
  const u = b.t === a.t ? 0 : clamp((t - a.t) / (b.t - a.t), 0, 1), e = u * u * (3 - 2 * u), out = {};
  fields.forEach(f => { const x = g(a, f), y = g(b, f); out[f] = x + (y - x) * e; }); return out;
}
function actPoseAt(a, pt) {
  const t = actTime(a, pt);
  if (a.fn) return { ...ACT_DEF, ...a.fn(t, a) };
  return { ...ACT_DEF, ...actInterp(a.keys || [], t, a.dur || 1, a.loop !== false, ACT_FIELDS, ACT_DEF) };
}
function actBake(a, n) { /* turn a code action into editable keys */
  if (!a.fn) return JSON.parse(JSON.stringify(a.keys || []));
  n = n || 8; const d = a.dur || 1, out = []; for (let i = 0; i < n; i++) { const t = d * i / n, p = actPoseAt(a, t), k = { t: +t.toFixed(3) }; ACT_FIELDS.forEach(f => { k[f] = Math.round(p[f]); }); out.push(k); } return out;
}
function actJoints(R, h) {
  const D = Math.PI / 180, L = (R.lean || 0) * D, piv = [0, -108], dx = 0, dy = -194 + 108;
  const S0 = [piv[0] + dx * Math.cos(L) - dy * Math.sin(L), piv[1] + dx * Math.sin(L) + dy * Math.cos(L)];
  const hand = (u, f) => { const p1 = [S0[0] + Math.sin(u * D) * 44, S0[1] + Math.cos(u * D) * 44]; return [p1[0] + Math.sin((u + f) * D) * 42, p1[1] + Math.cos((u + f) * D) * 42]; };
  const foot = (th, kb) => { const k = [Math.sin(th * D) * 54, -108 + Math.cos(th * D) * 54], s = (th - kb) * D; return [k[0] + Math.sin(s) * 54 + 10, k[1] + Math.cos(s) * 54 - 2]; };
  const off = p => [(p[0] + (R.x || 0)) * h, (p[1] + (R.y || 0)) * h];
  return { hn: off(hand(R.an, R.ak)), hf: off(hand(R.fn, R.fk)), fn: off(foot(R.tn, R.kn)), ff: off(foot(R.tf, R.kf)) };
}
function actPropPose(pr, pt, a, J) {
  const t = actTime(a, pt); let x = pr.x || 0, y = pr.y || 0, rot = pr.rot || 0, s = pr.s == null ? 1 : pr.s;
  if (pr.mv) { const m = pr.mv, u = clamp((t - (m.t0 || 0)) / Math.max(.05, (m.t1 == null ? a.dur : m.t1) - (m.t0 || 0)), 0, 1), e = u * u * (3 - 2 * u); x += ((m.x2 || 0) - x) * e; y += ((m.y2 || 0) - y) * e - (m.arc || 0) * Math.sin(Math.PI * u); rot += (m.spin || 0) * 360 * u; }
  else if (pr.fn) { const q = pr.fn(t); x = q.x == null ? x : q.x; y = q.y == null ? y : q.y; rot = q.rot == null ? rot : q.rot; }
  if (pr.attach && J[pr.attach]) { x += J[pr.attach][0]; y += J[pr.attach][1]; }
  return { x, y, rot, s };
}
function actJointsFront(R, bw, h) {
  const D = Math.PI / 180, hand = sd => { const a = (sd > 0 ? R.an : R.fn) * D, bd = (sd > 0 ? R.ak : R.fk) * D, sx = sd * (30 * bw - 3), sy = -194, p1 = [sx + sd * Math.sin(a) * 44, sy + Math.cos(a) * 44]; return [(p1[0] + sd * Math.sin(a + bd) * 42 + (R.x || 0)) * h, (p1[1] + Math.cos(a + bd) * 42 + (R.y || 0)) * h]; };
  const foot = sd => { const a = (sd > 0 ? R.tn : R.tf) * D * sd, lift = Math.max(0, sd > 0 ? R.kn : R.kf) * .45; return [((sd * 15 * bw) + Math.sin(a) * 108 + (R.x || 0)) * h, (-108 + Math.cos(a) * 108 - lift + (R.y || 0)) * h]; };
  return { hn: hand(1), hf: hand(-1), fn: foot(1), ff: foot(-1) };
}
function actDrawProps(ctx, a, list, pt, layer) {
  list.filter(x => (x.pr.layer || 'front') === layer).forEach(({ pr, p }) => {
    const t = actTime(a, pt); if ((pr.from != null && t < pr.from) || (pr.until != null && t > pr.until)) return;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180); ctx.scale(p.s, p.s); propById(pr.key).draw(ctx, t); ctx.restore();
  });
}
function drawActionFront(ctx, c, a, o) {
  const pt = o.pt || 0, R = actPoseAt(a, pt), bt = BODY[c.body] || BODY.normal, J = actJointsFront(R, bt.bw, bt.h);
  const list = (a.props || []).filter(pr => PROPS.some(q => q.id === pr.key)).map(pr => ({ pr, p: actPropPose(pr, pt, a, J) }));
  actDrawProps(ctx, a, list, pt, 'back'); drawChar(ctx, c, { ...o, pose: 'stand', rigF: R, walk: false, back: a.view === 'back' }); actDrawProps(ctx, a, list, pt, 'front');
}
function drawActionChar(ctx, c, a, o) {
  const pt = o.pt || 0, R = actPoseAt(a, pt), bt = BODY[c.body] || BODY.normal, J = actJoints(R, bt.h);
  const list = (a.props || []).filter(pr => PROPS.some(q => q.id === pr.key)).map(pr => ({ pr, p: actPropPose(pr, pt, a, J) }));
  actDrawProps(ctx, a, list, pt, 'back'); drawCharSide(ctx, c, { ...o, rig: R, walk: false }); actDrawProps(ctx, a, list, pt, 'front');
}

/* ---- the user's own actions are kept in this browser, and also inside every project that was saved with them ---- */
function loadMyActions() {
  try { const l = JSON.parse(localStorage.getItem('golpo_actions') || '[]'); (Array.isArray(l) ? l : []).forEach(a => { if (a && a.id && a.name) { a.custom = true; registerAction(a); } }); } catch (e) { /* ignore */ }
}
function saveMyActions() {
  const mine = BACTS.filter(a => a.custom && !a.fn);
  try { localStorage.setItem('golpo_actions', JSON.stringify(mine)); } catch (e) { /* ignore */ }
  if (typeof S !== 'undefined' && S.p) S.p.acts = JSON.parse(JSON.stringify(mine));
}
function removeAction(a) {
  const i = BACTS.indexOf(a); if (i >= 0) BACTS.splice(i, 1); delete POSES[actPoseId(a)];
  (typeof S !== 'undefined' && S.p ? S.p.scenes : []).forEach(sc => sc.objs.forEach(o => (o.states || []).forEach(st => { if (st.pose === actPoseId(a)) st.pose = 'stand'; })));
  saveMyActions();
}
loadMyActions();
