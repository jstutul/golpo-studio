/* ===== Design maker: draw your own props and backgrounds from simple shapes ===== */
/* A design is a list of shapes. Props are drawn with their origin at the bottom centre (like the built-in props), x from -250 to 250, y from -450 up to 0.
   Backgrounds are 1280 x 720 (characters stand at y = 640). */
const DS_TYPES = { rect: 'Rectangle', round: 'Rounded box', ellipse: 'Circle / oval', tri: 'Triangle', star: 'Star', poly: 'Polygon', line: 'Line', text: 'Text' };
let DM = null;

function dsShape(t, x, y) {
  const s = { t, x, y, w: 120, h: 120, rot: 0, fill: '#e0a03a', fill2: '', stroke: '#2a2a2a', sw: 3, op: 1, n: t === 'star' ? 5 : 6, r: 18, str: 'Text', fs: 60 };
  if (t === 'line') { s.w = 200; s.h = 4; s.sw = 8; s.stroke = '#6b4a2b'; }
  if (t === 'text') { s.fill = '#ffffff'; s.sw = 0; s.w = 200; s.h = 70; }
  return s;
}
function dsPath(c, s) {
  const hw = s.w / 2, hh = s.h / 2; c.beginPath();
  if (s.t === 'rect') c.rect(-hw, -hh, s.w, s.h);
  else if (s.t === 'round') { const r = Math.min(+s.r || 0, hw, hh); c.moveTo(-hw + r, -hh); c.arcTo(hw, -hh, hw, hh, r); c.arcTo(hw, hh, -hw, hh, r); c.arcTo(-hw, hh, -hw, -hh, r); c.arcTo(-hw, -hh, hw, -hh, r); c.closePath(); }
  else if (s.t === 'ellipse') c.ellipse(0, 0, Math.max(1, hw), Math.max(1, hh), 0, 0, Math.PI * 2);
  else if (s.t === 'tri') { c.moveTo(0, -hh); c.lineTo(hw, hh); c.lineTo(-hw, hh); c.closePath(); }
  else if (s.t === 'star') { const n = Math.max(3, +s.n | 0); for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, k = i % 2 ? .45 : 1; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * hw * k, Math.sin(a) * hh * k); } c.closePath(); }
  else if (s.t === 'poly') { const n = Math.max(3, +s.n | 0); for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / n; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * hw, Math.sin(a) * hh); } c.closePath(); }
  else if (s.t === 'line') { c.moveTo(-hw, 0); c.lineTo(hw, 0); }
}
function dsDraw(c, shapes) {
  shapes.forEach(s => {
    c.save(); c.translate(s.x, s.y); c.rotate((s.rot || 0) * Math.PI / 180); c.globalAlpha = s.op == null ? 1 : s.op;
    if (s.t === 'text') {
      c.font = '700 ' + (s.fs || 60) + 'px ' + (typeof FONT !== 'undefined' ? FONT : 'sans-serif'); c.textAlign = 'center'; c.textBaseline = 'middle';
      if (s.sw > 0) { c.lineJoin = 'round'; c.lineWidth = s.sw * 2; c.strokeStyle = s.stroke; c.strokeText(s.str, 0, 0); }
      c.fillStyle = s.fill; c.fillText(s.str, 0, 0);
    } else {
      dsPath(c, s);
      if (s.t !== 'line') { if (s.fill2) { const g = c.createLinearGradient(0, -s.h / 2, 0, s.h / 2); g.addColorStop(0, s.fill); g.addColorStop(1, s.fill2); c.fillStyle = g; } else c.fillStyle = s.fill; c.fill(); }
      if (s.sw > 0) { c.lineWidth = s.sw; c.lineJoin = 'round'; c.lineCap = 'round'; c.strokeStyle = s.stroke; c.stroke(); }
    }
    c.restore();
  });
}
/* size of a prop = how far its shapes reach (turned boxes counted) */
function dsExtent(shapes) {
  let mx = 20, my = 20;
  shapes.forEach(s => {
    const a = (s.rot || 0) * Math.PI / 180, cs = Math.abs(Math.cos(a)), sn = Math.abs(Math.sin(a)), pad = (s.sw || 0) / 2;
    const hw = (s.w * cs + s.h * sn) / 2 + pad, hh = (s.w * sn + s.h * cs) / 2 + pad;
    mx = Math.max(mx, Math.abs(s.x) + hw); my = Math.max(my, -(s.y - hh));
  });
  return { w: Math.round(Math.min(500, mx * 2)), h: Math.round(Math.min(450, my)) };
}
function registerDesign(d) {
  const list = d.kind === 'bg' ? BGS : PROPS, i = list.findIndex(x => x.id === d.id);
  const item = { id: d.id, name: d.name, grp: 'mine', custom: true, kind: d.kind, shapes: d.shapes, top: d.top, bottom: d.bottom };
  if (d.kind === 'bg') item.draw = (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, d.top || '#74c6ee'); g.addColorStop(1, d.bottom || '#e3f5fc'); c.fillStyle = g; c.fillRect(0, 0, w, h); dsDraw(c, d.shapes); };
  else { const e = dsExtent(d.shapes); item.w = e.w; item.h = e.h; item.draw = c => dsDraw(c, d.shapes); }
  if (i >= 0) list[i] = item; else list.push(item);
}
const myDesigns = () => [...PROPS, ...BGS].filter(x => x.custom && x.shapes);
function saveMyDesigns() {
  const mine = myDesigns().map(x => ({ id: x.id, kind: x.kind, name: x.name, shapes: x.shapes, top: x.top, bottom: x.bottom }));
  try { localStorage.setItem('golpo_designs', JSON.stringify(mine)); } catch (e) { /* ignore */ }
  if (typeof S !== 'undefined' && S.p) S.p.designs = JSON.parse(JSON.stringify(mine));
}
/* the project carries the designs it can use, so it opens correctly on another computer */
function syncDesigns() { const mine = myDesigns(); if (S.p && (mine.length || S.p.designs)) S.p.designs = mine.map(x => ({ id: x.id, kind: x.kind, name: x.name, shapes: x.shapes, top: x.top, bottom: x.bottom })); }
function loadMyDesigns() { try { const l = JSON.parse(localStorage.getItem('golpo_designs') || '[]'); (Array.isArray(l) ? l : []).forEach(d => { if (d && d.id && d.name && Array.isArray(d.shapes)) registerDesign(d); }); } catch (e) { /* ignore */ } }
function removeDesign(id) {
  [PROPS, BGS].forEach(l => { const i = l.findIndex(x => x.id === id && x.custom); if (i >= 0) l.splice(i, 1); });
  (S.p ? S.p.scenes : []).forEach(sc => { sc.objs = sc.objs.filter(o => !(o.kind === 'prop' && o.key === id)); if (sc.bg && sc.bg.id === id) sc.bg = { type: 'preset', id: BGS[0].id, color: '#bfe6f5', asset: null }; });
  saveMyDesigns();
}
loadMyDesigns();

/* ---- the editor ---- */
const DM_PROP = { w: 500, h: 500, ox: 250, oy: 450, sc: 1 }, DM_BG = { w: 640, h: 360, ox: 0, oy: 0, sc: .5 };
const dmV = () => DM.kind === 'bg' ? DM_BG : DM_PROP;
const dmSel = () => DM.shapes[DM.sel] || null;
function dmSnap() { DM.hist.push(JSON.stringify({ s: DM.shapes, sel: DM.sel })); if (DM.hist.length > 60) DM.hist.shift(); }
function dmUndo() { const h = DM.hist.pop(); if (!h) return; const o = JSON.parse(h); DM.shapes = o.s; DM.sel = o.sel; dmPanel(); dmDraw(); }

function designMaker(kind) {
  if (S.playing) stopPlay();
  DM = { kind: kind || 'prop', id: '', name: '', shapes: [], sel: -1, top: '#74c6ee', bottom: '#e3f5fc', hist: [], drag: null };
  const d = $('#dlg');
  d.innerHTML = `<div class="dlg" style="width:100%"><header><h2>Design maker</h2><button class="btn sm" data-x="close">Close</button></header>
  <div class="dlgbody"><div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">
    <div style="flex:0 1 520px;min-width:0;max-width:100%">
      <canvas id="dmc" style="width:100%;border:1px solid var(--line);border-radius:8px;background:#fff;touch-action:none;cursor:default"></canvas>
      <p class="hint" id="dmHint"></p>
    </div>
    <div id="dmPanel" style="flex:1 1 300px;min-width:0"></div>
  </div></div>
  <footer><button class="btn" id="dmUndo">Undo</button><button class="btn" id="dmNew">New design</button><button class="btn primary" id="dmSave">Save design</button></footer></div>`;
  d.showModal(); d.onclick = dmClick; d.oninput = dmInput; d.onchange = dmInput;
  $('#dmUndo').onclick = dmUndo; $('#dmNew').onclick = () => { designMaker(DM.kind); };
  $('#dmSave').onclick = dmSaveIt;
  const cv = $('#dmc'); cv.addEventListener('pointerdown', dmDown); cv.addEventListener('pointermove', dmMove); cv.addEventListener('pointerup', dmUp); cv.addEventListener('pointercancel', dmUp);
  dmPanel(); dmDraw();
}
function dmSetKind(k) { if (DM.kind === k) return; DM.kind = k; DM.id = ''; DM.shapes = []; DM.sel = -1; DM.hist = []; dmPanel(); dmDraw(); }

function dmPanel() {
  const s = dmSel(), mine = myDesigns(), esc2 = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const f = (label, k, type, extra) => `<div class="fld" style="width:${type === 'color' ? 104 : 104}px"><label for="dm_${k}">${label}</label><input id="dm_${k}" data-dm="${k}" type="${type}" value="${esc2(s[k])}" ${extra || ''}></div>`;
  $('#dmPanel').innerHTML = `
  <div class="row" style="gap:6px;margin-bottom:8px">
    <button class="chip ${DM.kind === 'prop' ? 'on' : ''}" data-dmk="prop">Prop (an object)</button><button class="chip ${DM.kind === 'bg' ? 'on' : ''}" data-dmk="bg">Background (a place)</button></div>
  <div class="field"><label for="dmName">Name</label><input id="dmName" data-dm="name" type="text" value="${esc2(DM.name)}" placeholder="${DM.kind === 'bg' ? 'My place' : 'My thing'}"></div>
  ${DM.kind === 'bg' ? `<div class="row" style="gap:10px"><div class="fld" style="width:110px"><label for="dmTop">Sky top</label><input id="dmTop" data-dm="top" type="color" value="${DM.top}"></div><div class="fld" style="width:110px"><label for="dmBot">Sky bottom</label><input id="dmBot" data-dm="bottom" type="color" value="${DM.bottom}"></div></div>` : ''}
  <div class="hint" style="margin:8px 0 3px">Add a shape</div>
  <div class="chips">${Object.entries(DS_TYPES).map(([k, v]) => `<button class="chip" data-dmadd="${k}">${v}</button>`).join('')}</div>
  <div class="hint" style="margin:10px 0 3px">Layers (top one is in front)</div>
  <div class="chips">${DM.shapes.map((x, i) => `<button class="chip ${i === DM.sel ? 'on' : ''}" data-dmsel="${i}">${i + 1}. ${DS_TYPES[x.t]}</button>`).reverse().join('') || '<span class="hint">No shapes yet. Add one above.</span>'}</div>
  ${s ? `<div class="hint" style="margin:10px 0 3px">Selected: ${DS_TYPES[s.t]}</div>
  <div class="row" style="gap:8px;flex-wrap:wrap">
    ${s.t === 'line' ? '' : f('Colour', 'fill', 'color')}${s.t === 'line' || s.t === 'text' ? '' : `<div class="fld" style="width:130px"><label for="dm_fill2">Fade to (2nd colour)</label><div class="row" style="gap:4px"><input id="dm_fill2" data-dm="fill2" type="color" value="${s.fill2 || s.fill}"><button class="btn sm" data-dmact="nofade" aria-label="No fade">None</button></div></div>`}
    ${f('Outline', 'stroke', 'color')}${f(s.t === 'line' ? 'Thickness' : 'Outline size', 'sw', 'number', 'min="0" max="60" step="1"')}
    ${f('Left to right', 'x', 'number', 'step="5"')}${f('Up and down', 'y', 'number', 'step="5"')}${s.t === 'line' ? f('Length', 'w', 'number', 'min="5" step="5"') : s.t === 'text' ? f('Text size', 'fs', 'number', 'min="10" max="300" step="5"') : f('Width', 'w', 'number', 'min="5" step="5"') + f('Height', 'h', 'number', 'min="5" step="5"')}
    ${f('Turn (degrees)', 'rot', 'number', 'step="5"')}${f('See-through', 'op', 'number', 'min="0.1" max="1" step="0.1"')}
    ${s.t === 'star' || s.t === 'poly' ? f(s.t === 'star' ? 'Points' : 'Sides', 'n', 'number', 'min="3" max="20" step="1"') : ''}${s.t === 'round' ? f('Round corners', 'r', 'number', 'min="0" max="200" step="2"') : ''}
    ${s.t === 'text' ? `<div class="fld" style="width:190px"><label for="dm_str">Words</label><input id="dm_str" data-dm="str" type="text" value="${esc2(s.str)}"></div>` : ''}
  </div>
  <div class="row" style="gap:6px;margin-top:8px"><button class="btn sm" data-dmact="front">To front</button><button class="btn sm" data-dmact="back">To back</button><button class="btn sm" data-dmact="dup">Copy</button><button class="btn sm" data-dmact="flip">Mirror</button><button class="btn sm danger" data-dmact="del">Delete</button></div>` : ''}
  <div class="hint" style="margin:14px 0 3px">Your saved designs</div>
  <div class="chips">${mine.map(x => `<button class="chip" data-dmedit="${x.id}">${esc2(x.name)} (${x.kind === 'bg' ? 'background' : 'prop'})</button>`).join('') || '<span class="hint">Nothing saved yet.</span>'}</div>
  ${DM.id ? `<div class="row" style="margin-top:6px"><button class="btn sm danger" data-dmact="rmdesign">Delete this saved design</button></div>` : ''}`;
  $('#dmHint').textContent = DM.kind === 'bg'
    ? 'Click a shape to select it. Drag to move, drag the square corner to resize, drag the round handle to turn. The dashed line is where characters stand.'
    : 'Click a shape to select it. Drag to move, drag the square corner to resize, drag the round handle to turn. The line at the bottom is the ground. The object stands on it.';
}

function dmDraw() {
  const cv = $('#dmc'); if (!cv) return; const V = dmV(); cv.width = V.w * 2; cv.height = V.h * 2; const c = cv.getContext('2d'); c.scale(2, 2);
  c.save(); c.translate(V.ox, V.oy); c.scale(V.sc, V.sc);
  if (DM.kind === 'bg') {
    const g = c.createLinearGradient(0, 0, 0, 720); g.addColorStop(0, DM.top); g.addColorStop(1, DM.bottom); c.fillStyle = g; c.fillRect(0, 0, 1280, 720);
  } else {
    c.fillStyle = '#f7f9fb'; c.fillRect(-250, -450, 500, 500); c.strokeStyle = '#dfe6ec'; c.lineWidth = 1;
    for (let x = -250; x <= 250; x += 50) { c.beginPath(); c.moveTo(x, -450); c.lineTo(x, 50); c.stroke(); } for (let y = -450; y <= 50; y += 50) { c.beginPath(); c.moveTo(-250, y); c.lineTo(250, y); c.stroke(); }
    c.fillStyle = '#e3ecdf'; c.fillRect(-250, 0, 500, 50);
  }
  dsDraw(c, DM.shapes);
  if (DM.kind === 'bg') { c.setLineDash([14, 10]); c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 640); c.lineTo(1280, 640); c.stroke(); c.setLineDash([]); }
  else { c.strokeStyle = 'rgba(0,0,0,.55)'; c.lineWidth = 2; c.beginPath(); c.moveTo(-250, 0); c.lineTo(250, 0); c.stroke(); }
  const s = dmSel();
  if (s) {
    c.save(); c.translate(s.x, s.y); c.rotate((s.rot || 0) * Math.PI / 180); const hw = s.w / 2, hh = s.t === 'line' ? Math.max(s.h / 2, 10) : s.h / 2, k = 1 / V.sc;
    c.strokeStyle = '#1478ff'; c.lineWidth = 2 * k; c.setLineDash([6 * k, 4 * k]); c.strokeRect(-hw, -hh, s.w, hh * 2); c.setLineDash([]);
    c.fillStyle = '#fff'; c.lineWidth = 2 * k; c.fillRect(hw - 7 * k, hh - 7 * k, 14 * k, 14 * k); c.strokeRect(hw - 7 * k, hh - 7 * k, 14 * k, 14 * k);
    c.beginPath(); c.moveTo(0, -hh); c.lineTo(0, -hh - 26 * k); c.stroke(); c.beginPath(); c.arc(0, -hh - 30 * k, 7 * k, 0, 7); c.fill(); c.stroke();
    c.restore();
  }
  c.restore();
}
/* pointer position in design units */
function dmPt(e) { const cv = $('#dmc'), r = cv.getBoundingClientRect(), V = dmV(); return { x: ((e.clientX - r.left) * V.w / r.width - V.ox) / V.sc, y: ((e.clientY - r.top) * V.h / r.height - V.oy) / V.sc }; }
function dmLocal(s, p) { const a = -(s.rot || 0) * Math.PI / 180, dx = p.x - s.x, dy = p.y - s.y; return { x: dx * Math.cos(a) - dy * Math.sin(a), y: dx * Math.sin(a) + dy * Math.cos(a) }; }
function dmHit(p) {
  for (let i = DM.shapes.length - 1; i >= 0; i--) { const s = DM.shapes[i], l = dmLocal(s, p), pad = s.t === 'line' ? Math.max(10, s.sw) : 0; if (Math.abs(l.x) <= s.w / 2 + pad && Math.abs(l.y) <= (s.t === 'line' ? pad : s.h / 2)) return i; }
  return -1;
}
function dmDown(e) {
  const p = dmPt(e), s = dmSel(), V = dmV(), k = 1 / V.sc; let mode = null;
  if (s) { const l = dmLocal(s, p), hh = s.t === 'line' ? Math.max(s.h / 2, 10) : s.h / 2;
    if (Math.hypot(l.x - s.w / 2, l.y - hh) < 14 * k) mode = 'size'; else if (Math.hypot(l.x, l.y + hh + 30 * k) < 14 * k) mode = 'rot'; }
  if (!mode) { const i = dmHit(p); if (i < 0) { DM.sel = -1; dmPanel(); dmDraw(); return; } if (DM.sel !== i) { DM.sel = i; dmPanel(); } mode = 'move'; }
  dmSnap(); const sh = dmSel(); DM.drag = { mode, p0: p, x0: sh.x, y0: sh.y }; e.target.setPointerCapture(e.pointerId); e.preventDefault(); dmDraw();
}
function dmMove(e) {
  const d = DM.drag; if (!d) return; const s = dmSel(), p = dmPt(e); if (!s) return;
  if (d.mode === 'move') { s.x = Math.round(d.x0 + p.x - d.p0.x); s.y = Math.round(d.y0 + p.y - d.p0.y); }
  else if (d.mode === 'size') { const l = dmLocal(s, p); s.w = Math.max(5, Math.round(l.x * 2)); if (s.t !== 'line' && s.t !== 'text') s.h = Math.max(5, Math.round(l.y * 2)); else if (s.t === 'text') s.fs = Math.max(10, Math.round(s.w / Math.max(1, s.str.length) * 1.6)); }
  else if (d.mode === 'rot') { s.rot = Math.round((Math.atan2(p.y - s.y, p.x - s.x) * 180 / Math.PI + 90) / 5) * 5; }
  dmDraw();
}
function dmUp() { if (DM && DM.drag) { DM.drag = null; dmPanel(); dmDraw(); } }

function dmInput(e) {
  const t = e.target, k = t.dataset && t.dataset.dm; if (!k || !DM) return;
  if (k === 'name') { DM.name = t.value; return; }
  if (k === 'top' || k === 'bottom') { DM[k] = t.value; dmDraw(); return; }
  const s = dmSel(); if (!s) return; if (e.type === 'input' && !DM.typing) { dmSnap(); DM.typing = true; setTimeout(() => { DM.typing = false; }, 600); }
  s[k] = (t.type === 'number') ? (+t.value || 0) : t.value; if (k === 'op') s.op = Math.min(1, Math.max(.1, s.op || 1)); dmDraw();
  if (e.type === 'change' && (k === 'w' || k === 'h' || k === 'fs' || k === 'str')) dmPanel();
}
function dmClick(e) {
  const b = e.target.closest && e.target.closest('button'); if (!b || !DM) return; const ds = b.dataset;
  if (ds.dmk) { dmSetKind(ds.dmk); return; }
  if (ds.dmadd) { dmSnap(); const V = dmV(); DM.shapes.push(dsShape(ds.dmadd, DM.kind === 'bg' ? 640 : 0, DM.kind === 'bg' ? 360 : -200)); DM.sel = DM.shapes.length - 1; dmPanel(); dmDraw(); return; }
  if (ds.dmsel) { DM.sel = +ds.dmsel; dmPanel(); dmDraw(); return; }
  if (ds.dmedit) { const x = myDesigns().find(q => q.id === ds.dmedit); if (!x) return; DM = { ...DM, kind: x.kind, id: x.id, name: x.name, shapes: JSON.parse(JSON.stringify(x.shapes)), sel: -1, top: x.top || '#74c6ee', bottom: x.bottom || '#e3f5fc', hist: [] }; dmPanel(); dmDraw(); return; }
  const a = ds.dmact; if (!a) return; const s = dmSel();
  if (a === 'rmdesign') { removeDesign(DM.id); const k = DM.kind; renderLibrary(); refreshAll(); designMaker(k); toast('Design deleted'); return; }
  if (!s) return; dmSnap();
  if (a === 'nofade') s.fill2 = ''; else if (a === 'del') { DM.shapes.splice(DM.sel, 1); DM.sel = -1; }
  else if (a === 'dup') { DM.shapes.push({ ...s, x: s.x + 30, y: s.y + 30 }); DM.sel = DM.shapes.length - 1; }
  else if (a === 'front') { DM.shapes.push(DM.shapes.splice(DM.sel, 1)[0]); DM.sel = DM.shapes.length - 1; }
  else if (a === 'back') { DM.shapes.unshift(DM.shapes.splice(DM.sel, 1)[0]); DM.sel = 0; }
  else if (a === 'flip') { s.x = -s.x + (DM.kind === 'bg' ? 1280 : 0); s.rot = -(s.rot || 0); }
  dmPanel(); dmDraw();
}
function dmSaveIt() {
  if (!DM.shapes.length) { toast('Add at least one shape first.', 3500); return; }
  const name = (DM.name || '').trim() || (DM.kind === 'bg' ? 'My place' : 'My thing');
  const id = DM.id || 'my' + Date.now().toString(36);
  registerDesign({ id, kind: DM.kind, name, shapes: JSON.parse(JSON.stringify(DM.shapes)), top: DM.top, bottom: DM.bottom });
  DM.id = id; DM.name = name; saveMyDesigns(); S.tab = DM.kind === 'bg' ? 'bgs' : 'props'; renderLibrary(); refreshAll(); dmPanel();
  toast('Saved "' + name + '". Find it under ' + (DM.kind === 'bg' ? 'Backgrounds' : 'Props') + ', "My designs".', 4500);
}
$('#btnDesign').addEventListener('click', () => designMaker('prop'));
