/* ===== Action maker: build your own moving poses and give them to any character ===== */
let AM = null;
const AM_ATTACH = { '': 'Placed beside the body', hn: 'Held in near hand', hf: 'Held in far hand', fn: 'On near foot', ff: 'On far foot' };
function amFresh() { const k = { t: 0 }; ACT_FIELDS.forEach(f => { k[f] = ACT_DEF[f]; }); return { id: '', name: 'My action', dur: 1.2, loop: true, keys: [k], props: [], custom: true }; }
function amClone(a) { const b = { id: '', name: a.name + ' copy', dur: a.dur || 1, loop: a.loop !== false, view: a.view || 'side', keys: actBake(a), props: JSON.parse(JSON.stringify((a.props || []).map(p => { const q = { ...p }; delete q.fn; return q; }))), custom: true }; b.keys.forEach(k => ACT_FIELDS.forEach(f => { if (k[f] == null) k[f] = ACT_DEF[f]; })); return b; }
function amClean(a) { const o = { id: a.id, name: a.name, dur: +a.dur, loop: !!a.loop, view: a.view === 'front' || a.view === 'back' ? a.view : undefined, grp: a.view === 'front' ? 'Front view' : a.view === 'back' ? 'Back view' : undefined, keys: a.keys.map(k => { const q = { t: +(+k.t).toFixed(3) }; ACT_FIELDS.forEach(f => { q[f] = Math.round(+k[f] * 10) / 10; }); return q; }), props: (a.props || []).map(p => { const q = { key: p.key, layer: p.layer || 'front' }; ['attach'].forEach(f => { if (p[f]) q[f] = p[f]; }); ['x', 'y', 'rot'].forEach(f => { if (+p[f]) q[f] = +p[f]; }); if (p.s != null && +p.s !== 1) q.s = +p.s; if (p.mv) q.mv = { ...p.mv }; if (p.from != null) q.from = p.from; if (p.until != null) q.until = p.until; return q; }) }; return o; }

function actionMaker() {
  if (S.playing) stopPlay();
  const o = selObj(), char = o && o.kind === 'char' ? o.char : { ...defaultChar(), ...CHAR_PRESETS[0].c };
  AM = { a: amFresh(), key: 0, t: 0, play: true, t0: performance.now(), char, raf: 0 };
  const d = $('#dlg');
  d.innerHTML = `<div class="dlg" style="width:100%"><header><h2>Action maker</h2><button class="btn sm" data-x="close">Close</button></header>
  <div class="dlgbody"><div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">
    <div style="flex:0 1 300px;min-width:0;max-width:100%">
      <canvas id="amc" width="440" height="420" style="width:100%;max-width:440px;border:1px solid var(--line);border-radius:8px;background:#eaf3f7"></canvas>
      <div class="row" style="gap:8px;margin-top:6px"><button class="btn sm" id="amPlay">Pause</button><input type="range" id="amT" min="0" max="1.2" step="0.01" value="0" aria-label="Preview time" style="flex:1"><span class="hint" id="amTv">0.00s</span></div>
      <p class="hint">The preview uses ${o && o.kind === 'char' ? 'the character you selected' : 'a sample character (select a character on the stage first to preview with it)'}.</p>
    </div>
    <div id="amPanel" style="flex:1 1 320px;min-width:0"></div>
  </div></div>
  <footer><button class="btn" id="amUse">Use on selected character</button><button class="btn" id="amCopy">Copy code</button><button class="btn primary" id="amSave">Save action</button></footer></div>`;
  d.showModal();
  amPanel(); amLoop();
  d.onclick = amClick; d.oninput = amInput; d.onchange = amInput;
  $('#amPlay').onclick = () => { AM.play = !AM.play; AM.t0 = performance.now() - AM.t * 1000; $('#amPlay').textContent = AM.play ? 'Pause' : 'Play'; };
  $('#amT').oninput = e => { AM.play = false; $('#amPlay').textContent = 'Play'; AM.t = +e.target.value; amDraw(); };
  $('#amUse').onclick = () => { const s = amSave(true); if (!s) return; const ob = selObj(); if (!ob || ob.kind !== 'char') { toast('Saved. Click a character on the stage, then press this again.', 4500); return; } commit(); setState(ob, S.t, { pose: actPoseId(s) }); refreshAll(); markDirty(); toast('"' + s.name + '" starts at the playhead. Set the pose to Stand to stop it.', 5000); };
  $('#amSave').onclick = () => { const s = amSave(false); if (s) toast('Saved "' + s.name + '". Find it under "Pose from here on".', 4500); };
  $('#amCopy').onclick = async () => { const a = amClean({ ...AM.a, id: AM.a.id || (AM.a.name.toLowerCase().replace(/[^a-z0-9]+/g, '') || 'action') }); const txt = 'BACTS_ADD(' + JSON.stringify(a, null, 1) + ');'; try { await navigator.clipboard.writeText(txt); toast('Code copied. Paste it into src/data/actions.js to keep it in the project files.', 5000); } catch (e) { toast('Copy was blocked by the browser.'); } };
}
function amSave(quiet) {
  const a = AM.a, nm = (a.name || '').trim(); if (!nm) { toast('Give the action a name first.'); return null; }
  if (!a.id) a.id = 'u' + Date.now().toString(36);
  const c = amClean(a); c.custom = true; registerAction(c); saveMyActions(); markDirty(); a.saved = true; amPanel(); if (!quiet) refreshAll(); else renderInspector(); return c;
}
function amCurKey() { return AM.a.keys[AM.key] || AM.a.keys[0]; }
function amPanel() {
  const a = AM.a, k = amCurKey(), el = $('#amPanel'); if (!el) return;
  const starts = BACTS.map(x => `<option value="${x.id}">${pEsc(x.name)}</option>`).join('');
  $('#amT').max = a.dur; 
  el.innerHTML = `
  <div class="row" style="gap:8px;flex-wrap:wrap"><div class="field" style="flex:2;min-width:150px"><label for="amName">Action name</label><input type="text" id="amName" data-am="name" value="${pEsc(a.name)}"></div>
    <div class="field" style="flex:1;min-width:120px"><label for="amStart">Start from</label><select id="amStart" data-am="start"><option value="">Blank</option>${starts}</select></div></div>
  <div class="row" style="gap:12px;flex-wrap:wrap;margin-bottom:6px"><div class="field" style="width:160px"><label for="amDur">Length (s)</label><input type="number" id="amDur" data-am="dur" min=".3" max="30" step=".1" value="${a.dur}"></div>
    <div class="field" style="width:190px"><label for="amView">Seen from</label><select id="amView" data-am="view"><option value="side" ${a.view !== 'front' ? 'selected' : ''}>Side (walking view)</option><option value="front" ${a.view === 'front' ? 'selected' : ''}>Front (facing us)</option><option value="back" ${a.view === 'back' ? 'selected' : ''}>Back (facing away)</option></select></div>
    <label class="hint row" style="gap:5px"><input type="checkbox" data-am="loop" ${a.loop ? 'checked' : ''}> repeat again and again</label></div>
  <div class="sec"><h3>Key poses</h3><p class="hint" style="margin:0 0 6px">A key pose is the body at one moment. The action moves smoothly from one key pose to the next.</p>
    <div class="chips">${a.keys.map((q, i) => `<button class="chip ${i === AM.key ? 'on' : ''}" data-am="pickkey" data-i="${i}">${(+q.t).toFixed(2)}s</button>`).join('')}<button class="chip" data-am="addkey">+ Key</button>${a.keys.length > 1 ? '<button class="chip" data-am="delkey">Delete key</button>' : ''}</div>
    <div class="field" style="width:190px;margin-top:6px"><label for="amKt">This key's time (s)</label><input type="number" id="amKt" data-am="keyt" min="0" step=".05" value="${(+k.t).toFixed(2)}" ${AM.key === 0 && a.keys.length > 0 && +k.t === 0 ? '' : ''}></div></div>
  <div class="sec"><h3>Body</h3>${ACT_FIELDS.map(f => `<div class="row" style="gap:8px;margin:2px 0"><label class="hint" style="width:150px" for="am_${f}">${ACT_NAMES[f]}</label><input type="range" id="am_${f}" data-amf="${f}" min="${ACT_RANGE[f][0]}" max="${ACT_RANGE[f][1]}" step="1" value="${Math.round(k[f])}" style="flex:1;min-width:0"><span class="hint" id="amv_${f}" style="width:34px;text-align:right">${Math.round(k[f])}</span></div>`).join('')}</div>
  <div class="sec"><h3>Things in the action (ball, bike, umbrella...)</h3>
    ${(a.props || []).map((p, i) => `<div style="border:1px solid var(--line);border-radius:8px;padding:8px;margin:6px 0">
      <div class="row" style="gap:6px;flex-wrap:wrap"><select data-ap="${i}" data-pf="key" aria-label="Prop">${PROPS.map(q => `<option value="${q.id}" ${q.id === p.key ? 'selected' : ''}>${pEsc(q.name)}</option>`).join('')}</select>
      <select data-ap="${i}" data-pf="attach" aria-label="Where">${Object.entries(AM_ATTACH).map(([v, n]) => `<option value="${v}" ${(p.attach || '') === v ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <select data-ap="${i}" data-pf="layer" aria-label="Layer"><option value="front" ${p.layer !== 'back' ? 'selected' : ''}>In front</option><option value="back" ${p.layer === 'back' ? 'selected' : ''}>Behind</option></select>
      <button class="btn sm danger" data-am="delprop" data-i="${i}">Remove</button></div>
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px">${[['x', 'Right'], ['y', 'Down'], ['s', 'Size'], ['rot', 'Turn°']].map(([f, n]) => `<label class="hint">${n} <input type="number" data-ap="${i}" data-pf="${f}" step="${f === 's' ? '.1' : '5'}" value="${p[f] != null ? p[f] : (f === 's' ? 1 : 0)}" style="width:62px"></label>`).join('')}</div>
      <details style="margin-top:6px"><summary class="hint">It moves (like a kicked ball)</summary><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:6px"><label class="hint"><input type="checkbox" data-ap="${i}" data-pf="mvon" ${p.mv ? 'checked' : ''}> moves</label>
      ${[['x2', 'To right'], ['y2', 'To down'], ['t0', 'From (s)'], ['t1', 'To (s)'], ['arc', 'Arc up'], ['spin', 'Spins']].map(([f, n]) => `<label class="hint">${n} <input type="number" data-ap="${i}" data-pm="${f}" step="${f === 't0' || f === 't1' || f === 'spin' ? '.1' : '10'}" value="${p.mv && p.mv[f] != null ? p.mv[f] : 0}" style="width:62px"></label>`).join('')}</div></details></div>`).join('') || '<p class="hint">Nothing yet.</p>'}
    <button class="btn sm" data-am="addprop">+ Add a thing</button></div>
  ${a.saved ? '<p class="hint">Saved. Press "Save action" again after more changes.</p>' : ''}
  ${(() => { const ex = BACTS.find(x => x.id === a.id && x.custom); return ex ? '<button class="btn sm danger" data-am="delaction">Delete this action</button>' : ''; })()}`;
  $('#amStart').value = '';
}
function amLoop() {
  if (!AM) return; const cv = $('#amc'); if (!cv || !document.body.contains(cv)) { AM = null; return; }
  if (AM.play) { const d = AM.a.dur || 1; let t = (performance.now() - AM.t0) / 1000; if (AM.a.loop === false) { if (t > d + .6) { AM.t0 = performance.now(); t = 0; } AM.t = Math.min(t, d); } else AM.t = t % d; $('#amT').value = AM.t; }
  amDraw(); AM.raf = requestAnimationFrame(amLoop);
}
function amDraw() {
  const cv = $('#amc'); if (!cv || !AM) return; const g = cv.getContext('2d'); g.clearRect(0, 0, cv.width, cv.height);
  g.fillStyle = '#eaf3f7'; g.fillRect(0, 0, cv.width, cv.height); g.fillStyle = '#cfe3d4'; g.fillRect(0, 372, cv.width, 60);
  g.save(); g.translate(150, 372); g.scale(.78, .78); try { (AM.a.view === 'front' || AM.a.view === 'back' ? drawActionFront : drawActionChar)(g, AM.char, AM.a, { t: AM.t, pt: AM.t, expr: 'happy' }); } catch (e) { /* ignore half-filled values */ } g.restore();
  const tv = $('#amTv'); if (tv) tv.textContent = AM.t.toFixed(2) + 's';
}
function amInput(e) {
  const t = e.target; if (!AM || !t) return; const a = AM.a;
  if (t.dataset.amf) { const f = t.dataset.amf, v = +t.value; amCurKey()[f] = v; const sp = $('#amv_' + f); if (sp) sp.textContent = Math.round(v); AM.play = false; AM.t = +amCurKey().t; $('#amPlay').textContent = 'Play'; $('#amT').value = AM.t; amDraw(); return; }
  if (t.dataset.ap != null) {
    const p = a.props[+t.dataset.ap]; if (!p) return;
    if (t.dataset.pf === 'mvon') { p.mv = t.checked ? { x2: 200, y2: 0, t0: 0, t1: a.dur, arc: 0, spin: 0 } : null; if (e.type === 'change') amPanel(); return; }
    if (t.dataset.pm) { if (!p.mv) p.mv = { x2: 0, y2: 0, t0: 0, t1: a.dur, arc: 0, spin: 0 }; p.mv[t.dataset.pm] = +t.value; return; }
    const f = t.dataset.pf; p[f] = (f === 'key' || f === 'attach' || f === 'layer') ? t.value : +t.value; return;
  }
  const m = t.dataset.am; if (!m) return;
  if (m === 'name') a.name = t.value; else if (m === 'dur') { a.dur = Math.max(.3, +t.value || 1); $('#amT').max = a.dur; } else if (m === 'loop') a.loop = t.checked;
  else if (m === 'view') { a.view = t.value; }
  else if (m === 'keyt') { amCurKey().t = Math.max(0, +t.value || 0); }
  else if (m === 'start' && t.value && e.type === 'change') { const src = BACTS.find(x => x.id === t.value); if (src) { const keep = a.name; AM.a = amClone(src); AM.a.name = keep === 'My action' ? src.name + ' (mine)' : keep; AM.key = 0; AM.t = 0; amPanel(); $('#amT').value = 0; } }
}
function amClick(e) {
  const b = e.target.closest('[data-am]'); if (!b || !AM) return; const m = b.dataset.am, a = AM.a;
  if (m === 'pickkey') { AM.key = +b.dataset.i; AM.play = false; AM.t = +amCurKey().t; $('#amPlay').textContent = 'Play'; $('#amT').value = AM.t; amPanel(); amDraw(); }
  else if (m === 'addkey') { const t = AM.play ? AM.t : AM.t, cur = actPoseAt({ ...a, loop: a.loop }, Math.min(t, a.dur)), k = { t: +Math.min(a.dur, Math.max(0, AM.t)).toFixed(2) }; ACT_FIELDS.forEach(f => { k[f] = Math.round(cur[f]); }); if (a.keys.some(q => Math.abs(q.t - k.t) < .02)) k.t = +Math.min(a.dur, k.t + .2).toFixed(2); a.keys.push(k); a.keys.sort((x, y) => x.t - y.t); AM.key = a.keys.indexOf(k); AM.play = false; AM.t = k.t; $('#amPlay').textContent = 'Play'; amPanel(); amDraw(); }
  else if (m === 'delkey') { if (a.keys.length > 1) { a.keys.splice(AM.key, 1); AM.key = Math.max(0, AM.key - 1); amPanel(); } }
  else if (m === 'addprop') { a.props.push({ key: PROPS.some(q => q.id === 'football') ? 'football' : PROPS[0].id, x: 60, y: 0, layer: 'front' }); amPanel(); }
  else if (m === 'delprop') { a.props.splice(+b.dataset.i, 1); amPanel(); }
  else if (m === 'delaction') { const ex = BACTS.find(x => x.id === a.id && x.custom); if (ex) { removeAction(ex); AM.a = amFresh(); AM.key = 0; amPanel(); refreshAll(); toast('Action deleted.'); } }
}
$('#btnAction').addEventListener('click', actionMaker);
