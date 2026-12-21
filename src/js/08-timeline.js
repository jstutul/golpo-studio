/* ===== Timeline: rows, keyframes, clips, scrubbing, playhead ===== */
const LBL = 148;
function laneAssign(clips) {
  const ends = [], map = new Map();
  clips.slice().sort((a, b) => a.start - b.start).forEach(c => { let l = ends.findIndex(e => e <= c.start + .001); if (l < 0) { l = ends.length; ends.push(0); } ends[l] = c.start + c.dur; map.set(c.id, l); });
  return { map, n: Math.max(1, ends.length) };
}
function renderTimeline() {
  const sc = scene(), z = S.zoom, tw = Math.ceil(sc.dur * z) + 40, el = $('#tl'); el.style.width = (LBL + tw) + 'px';
  let h = `<div class="tlrow ruler"><div class="tllabel" style="cursor:default;color:var(--mute)">seconds</div><div class="tltrack" data-scrub style="width:${tw}px">`;
  for (let s = 0; s <= sc.dur; s++) { h += `<div class="tick" style="left:${s * z}px">${s}</div>`; if (s < sc.dur) h += `<div class="tick minor" style="left:${s * z + z / 2}px"></div>`; }
  h += '</div></div>';
  sc.objs.slice().reverse().forEach(o => {
    h += `<div class="tlrow ${S.sel === o.id ? 'sel' : ''}" data-row="${o.id}"><div class="tllabel" title="${esc(o.name)}">${esc(o.name)}</div><div class="tltrack" data-scrub style="width:${tw}px">`;
    o.states.forEach((s, i) => { if (i) h += `<div class="st" style="left:${s.t * z}px" title="Face or pose change"></div>`; });
    o.keys.forEach(k => { const on = S.selKey && S.selKey.obj === o.id && Math.abs(S.selKey.t - k.t) < .02; h += `<div class="key ${on ? 'sel' : ''}" data-key="${o.id}" data-t="${k.t}" style="left:${k.t * z}px" title="Keyframe at ${fmtT(k.t)}"></div>`; });
    h += '</div></div>';
  });
  const L = laneAssign(sc.clips), rh = L.n * 26 + 6;
  h += `<div class="tlrow" style="height:${rh}px"><div class="tllabel" style="cursor:default;color:var(--mute)">voice and sound</div><div class="tltrack" data-scrub style="width:${tw}px">`;
  sc.clips.forEach(c => {
    const o = sc.objs.find(q => q.id === c.objId), lbl = c.type === 'sfx' ? SFX_NAMES[c.sfx] : ((o ? o.name : '') + (c.text ? ': ' + c.text : ''));
    h += `<div class="clipbar ${c.type === 'sfx' ? 'sfx' : ''} ${S.selClip === c.id ? 'sel' : ''}" data-clip="${c.id}" style="left:${c.start * z}px;width:${Math.max(18, c.dur * z)}px;top:${3 + L.map.get(c.id) * 26}px" title="${esc(lbl)}">${esc(lbl)}<i class="rz" data-rz="${c.id}"></i></div>`;
  });
  h += '</div></div><div class="playhead" id="ph"></div>';
  el.innerHTML = h; updatePlayhead();
}
const refreshTL = renderTimeline;
function updatePlayhead() {
  const ph = $('#ph'); if (ph) ph.style.left = (LBL + S.t * S.zoom) + 'px';
  $('#timeLbl').textContent = fmtT(gTime()) + ' / ' + fmtT(totalDur());
  if (S.playing) { const sc = $('#tlScroll'), x = LBL + S.t * S.zoom; if (x > sc.scrollLeft + sc.clientWidth - 30 || x < sc.scrollLeft + LBL) sc.scrollLeft = Math.max(0, x - LBL - 40); }
}
function setPlayIcon() { const b = $('#btnPlay'); b.innerHTML = ic(S.playing ? 'pause' : 'play'); b.setAttribute('aria-label', S.playing ? 'Pause' : 'Play'); }

function refreshAll() { renderSceneTabs(); renderInspector(); renderTimeline(); drawStage(); }
function refreshSel() { renderInspector(); renderTimeline(); drawStage(); }

/* ---- interaction ---- */
const tlEl = $('#tl');
function tlT(e) { const r = $('#ph').parentElement.getBoundingClientRect(); return clamp((e.clientX - r.left - LBL) / S.zoom, 0, scene().dur); }
let TD = null;
tlEl.addEventListener('pointerdown', e => {
  const sc = scene(), keyEl = e.target.closest('[data-key]'), rz = e.target.closest('[data-rz]'), clipEl = e.target.closest('[data-clip]'), rowEl = e.target.closest('[data-row]');
  if (S.playing) stopPlay();
  if (keyEl) {
    const o = getObj(keyEl.dataset.key), k = o.keys.find(q => Math.abs(q.t - +keyEl.dataset.t) < .001); S.sel = o.id; S.selKey = { obj: o.id, t: k.t }; S.selClip = null;
    TD = { type: 'key', o, k, x0: e.clientX, t0: k.t, moved: false }; tlEl.setPointerCapture(e.pointerId); renderInspector(); renderTimeline(); drawStage(); e.preventDefault(); return;
  }
  if (clipEl) {
    const c = sc.clips.find(q => q.id === clipEl.dataset.clip); S.selClip = c.id; S.selKey = null;
    TD = { type: rz ? 'clipdur' : 'clip', c, x0: e.clientX, s0: c.start, d0: c.dur, moved: false }; tlEl.setPointerCapture(e.pointerId); renderInspector(); renderTimeline(); e.preventDefault(); return;
  }
  const lab = e.target.closest('.tllabel');
  if (rowEl && lab) { S.sel = rowEl.dataset.row; S.selKey = null; S.selClip = null; refreshSel(); return; }
  if (e.target.closest('[data-scrub]')) { TD = { type: 'scrub' }; tlEl.setPointerCapture(e.pointerId); seekScene(tlT(e)); e.preventDefault(); }
});
tlEl.addEventListener('pointermove', e => {
  if (!TD) return;
  if (TD.type === 'scrub') { seekScene(tlT(e)); return; }
  const dt = (e.clientX - TD.x0) / S.zoom; if (!TD.moved && Math.abs(e.clientX - TD.x0) < 3) return;
  if (!TD.moved) { commit(); TD.moved = true; }
  if (TD.type === 'key') { TD.k.t = clamp(snapT(TD.t0 + dt), 0, scene().dur); TD.o.keys.sort((a, b) => a.t - b.t); S.selKey = { obj: TD.o.id, t: TD.k.t }; renderTimeline(); drawStage(); }
  else if (TD.type === 'clip') { TD.c.start = Math.max(0, snapT(TD.s0 + dt)); renderTimeline(); }
  else if (TD.type === 'clipdur') { TD.c.dur = Math.max(.2, snapT(TD.d0 + dt)); renderTimeline(); }
});
const tlEnd = () => { if (!TD) return; const t = TD; TD = null; if (t.moved) { markDirty(); renderInspector(); } if (t.type === 'key') seekScene(S.t); };
tlEl.addEventListener('pointerup', tlEnd); tlEl.addEventListener('pointercancel', tlEnd);
$('#zoom').addEventListener('input', e => { S.zoom = +e.target.value; renderTimeline(); });
$('#libTabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b) { S.tab = b.dataset.tab; renderLibrary(); } });
$('#sceneTabs').addEventListener('click', e => { const b = e.target.closest('[data-sc]'); if (!b) return; if (S.playing) stopPlay(); S.si = +b.dataset.sc; S.t = 0; S.sel = null; S.selKey = null; S.selClip = null; refreshAll(); });
$('#btnAddScene').addEventListener('click', addScene);
$('#btnPlay').addEventListener('click', togglePlay);
$('#btnRew').addEventListener('click', () => { if (S.playing) stopPlay(); setG(0); refreshAll(); });
$('#btnUndo').addEventListener('click', doUndo); $('#btnRedo').addEventListener('click', doRedo);
$('#btnUndo').innerHTML = ic('undo'); $('#btnRedo').innerHTML = ic('redo'); $('#btnRew').innerHTML = ic('rew');
$('#pname').addEventListener('change', e => { S.p.name = e.target.value || 'My cartoon'; markDirty(); });

document.addEventListener('keydown', e => {
  const tag = (e.target.tagName || '').toLowerCase(); if (tag === 'input' || tag === 'textarea' || tag === 'select' || $('#dlg').open) return;
  const mod = e.ctrlKey || e.metaKey;
  if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); e.shiftKey ? doRedo() : doUndo(); return; }
  if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); doRedo(); return; }
  if (mod && e.key.toLowerCase() === 'c') { if (selObj()) { e.preventDefault(); copyObj(); } return; }
  if (mod && e.key.toLowerCase() === 'v') { e.preventDefault(); pasteObj(); return; }
  if (e.key === ' ') { e.preventDefault(); togglePlay(); return; }
  const o = selObj();
  if ((e.key === 'Delete' || e.key === 'Backspace')) {
    if (S.selClip) { clipAction('del'); return; }
    if (o && S.selKey && o.keys.length > 1) { commit(); o.keys = o.keys.filter(k => Math.abs(k.t - S.selKey.t) > .02); S.selKey = null; refreshAll(); markDirty(); return; }
    if (o) objAction('del'); return;
  }
  if (o && e.key.startsWith('Arrow')) { e.preventDefault(); const st = e.shiftKey ? 20 : 5; commit(); const ev = evalObj(o, S.t); setKey(o, S.t, { x: ev.x + (e.key === 'ArrowRight' ? st : e.key === 'ArrowLeft' ? -st : 0), y: ev.y + (e.key === 'ArrowDown' ? st : e.key === 'ArrowUp' ? -st : 0) }); drawStage(); renderTimeline(); syncInspectorFields(); markDirty(); }
});
