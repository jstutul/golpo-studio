/* ===== Save, open, autosave, video export, start-up ===== */
let dirtyT = 0, DB = null;
function markDirty() { clearTimeout(dirtyT); dirtyT = setTimeout(autosave, 900); }
function idb() {
  return DB || (DB = new Promise((res, rej) => { try { const r = indexedDB.open('golpo-studio', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); } }));
}
async function idbPut(k, v) { try { const d = await idb(); await new Promise((res, rej) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').put(v, k); t.oncomplete = res; t.onerror = () => rej(t.error); }); } catch (e) { /* storage unavailable */ } }
async function idbGet(k) { try { const d = await idb(); return await new Promise((res, rej) => { const q = d.transaction('kv').objectStore('kv').get(k); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); } catch (e) { return null; } }
function persistAsset(a) { idbPut('asset:' + a.id, { kind: a.kind, name: a.name, blob: a.blob }); }
function autosave() { syncDesigns(); idbPut('project', { p: S.p, si: S.si }); }
async function loadAutosave() {
  const d = await idbGet('project'); if (!d || !d.p || !d.p.scenes) return false;
  S.p = d.p; S.si = clamp(d.si || 0, 0, S.p.scenes.length - 1);
  const ids = new Set(); S.p.scenes.forEach(s => { s.objs.forEach(o => { if (o.asset) ids.add(o.asset); if (o.frames) o.frames.forEach(f => ids.add(f)); }); if (s.bg.asset) ids.add(s.bg.asset); s.clips.forEach(c => c.asset && ids.add(c.asset)); }); if (S.p.music.asset) ids.add(S.p.music.asset); if (S.p.wm && S.p.wm.asset) ids.add(S.p.wm.asset);
  for (const id of ids) { const r = await idbGet('asset:' + id); if (r && r.blob) await addAsset(r.kind, r.blob, r.name, id); }
  return true;
}

/* ---- giving the user a file ---- */
async function saveFile(blob, name) {
  try {
    const dl = window.claude && window.claude.use ? await window.claude.use('downloads') : null;
    if (dl) { try { await dl.save({ filename: name, data: blob }); return; } catch (e) { if (e && e.code === 'declined') return; if (e && e.code === 'host_unavailable') { toast('This app cannot save files. Open the studio in a browser on a computer.', 5000); return; } } }
  } catch (e) { /* capability not available, use a normal download */ }
  const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
}
const safeName = () => (S.p.name || 'cartoon').replace(/[^\p{L}\p{N} ._-]+/gu, '').trim() || 'cartoon';

/* ---- project file ---- */
const b64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1] || ''); f.readAsDataURL(blob); });
function unb64(s, type) { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], { type }); }
async function saveProject() {
  syncDesigns();
  const used = {}; for (const [id, a] of S.assets) used[id] = { kind: a.kind, name: a.name, type: a.blob.type, data: await b64(a.blob) };
  const blob = new Blob([JSON.stringify({ app: 'golpo-studio', p: S.p, assets: used })], { type: 'application/json' });
  saveFile(blob, safeName() + '.golpo.json'); toast('Project file saved');
}
async function openProject(file) {
  try {
    const d = JSON.parse(await file.text()); if (d.app !== 'golpo-studio' || !d.p || !d.p.scenes) throw new Error('bad');
    S.assets.clear(); for (const [id, a] of Object.entries(d.assets || {})) await addAsset(a.kind, unb64(a.data, a.type), a.name, id);
    S.p = d.p; S.si = 0; S.t = 0; S.sel = null; S.selKey = null; S.selClip = null; S.undo = []; S.redo = []; $('#pname').value = S.p.name; renderLibrary(); refreshAll(); updateUndoBtns(); markDirty(); toast('Project opened');
  } catch (e) { toast('That is not a Golpo Studio project file'); }
}
$('#btnSave').addEventListener('click', saveProject);
$('#btnOpen').addEventListener('click', () => $('#fileProject').click());
$('#fileProject').addEventListener('change', e => { const f = e.target.files[0]; if (f) openProject(f); e.target.value = ''; });


/* ---- My projects: several videos saved inside this browser ---- */
async function idbDel(k) { try { const d = await idb(); await new Promise((res, rej) => { const t = d.transaction('kv', 'readwrite'); t.objectStore('kv').delete(k); t.oncomplete = res; t.onerror = () => rej(t.error); }); } catch (e) { /* storage unavailable */ } }
async function idbKeys() { try { const d = await idb(); return await new Promise((res, rej) => { const q = d.transaction('kv').objectStore('kv').getAllKeys(); q.onsuccess = () => res(q.result || []); q.onerror = () => rej(q.error); }); } catch (e) { return []; } }
function assetIdsOf(p) {
  const ids = new Set(); p.scenes.forEach(s => { s.objs.forEach(o => { if (o.asset) ids.add(o.asset); if (o.frames) o.frames.forEach(f => ids.add(f)); }); if (s.bg && s.bg.asset) ids.add(s.bg.asset); s.clips.forEach(c => c.asset && ids.add(c.asset)); }); if (p.music && p.music.asset) ids.add(p.music.asset); return ids;
}
function projThumb(p) {
  try {
    const cv = document.createElement('canvas'); cv.width = 192; cv.height = 108; const c = cv.getContext('2d'); c.scale(192 / W, 108 / H);
    renderScene(c, p.scenes[0], Math.min(1.5, p.scenes[0].dur * .5), {}); return cv.toDataURL('image/jpeg', .72);
  } catch (e) { return ''; }
}
const projDur = p => p.scenes.reduce((a, s) => a + s.dur, 0);
const hasContent = p => p.scenes.some(s => s.objs.length || s.clips.length) || p.scenes.length > 1;
async function saveToMine(name, asCopy) {
  if (asCopy || !S.p.pid) S.p.pid = uid();
  if (name) { S.p.name = name; $('#pname').value = name; }
  syncDesigns(); const snap = JSON.parse(JSON.stringify(S.p));
  await idbPut('proj:' + S.p.pid, { id: S.p.pid, name: S.p.name || 'My cartoon', updated: Date.now(), scenes: snap.scenes.length, dur: projDur(snap), thumb: projThumb(S.p), p: snap, si: S.si });
  S.assets.forEach(persistAsset); autosave();
}
async function listMine() {
  const keys = (await idbKeys()).filter(k => typeof k === 'string' && k.startsWith('proj:')), out = [];
  for (const k of keys) { const r = await idbGet(k); if (r && r.p) out.push(r); }
  return out.sort((a, b) => b.updated - a.updated);
}
async function keepCurrent() { if (S.p.pid || hasContent(S.p)) { const had = !!S.p.pid; await saveToMine(null); return had ? '' : ' Your previous video was kept in My projects.'; } return ''; }
async function loadProjectData(p, si) {
  S.assets.clear();
  for (const id of assetIdsOf(p)) { const r = await idbGet('asset:' + id); if (r && r.blob) await addAsset(r.kind, r.blob, r.name, id); }
  (p.designs || []).forEach(d => { if (d && d.id && Array.isArray(d.shapes) && !myDesigns().some(x => x.id === d.id)) registerDesign(d); });
  (p.acts || []).forEach(a => { if (a && a.id && !BACTS.some(x => x.id === a.id && !x.custom)) { a.custom = true; registerAction(a); } });
  S.p = p; S.si = clamp(si || 0, 0, p.scenes.length - 1); S.t = 0; S.sel = null; S.selKey = null; S.selClip = null; S.undo = []; S.redo = [];
  $('#pname').value = S.p.name; renderLibrary(); refreshAll(); updateUndoBtns(); markDirty();
}
async function newBlank() {
  const note = await keepCurrent(); await loadProjectData(newProject(), 0); toast('New blank video.' + note, note ? 4500 : 2500);
}
async function openMine(id) {
  const r = await idbGet('proj:' + id); if (!r) { toast('That project is no longer saved'); return; }
  const note = S.p.pid === id ? '' : await keepCurrent(); const p0 = JSON.parse(JSON.stringify(r.p)); p0.pid = id;
  await loadProjectData(p0, r.si); closeDlg(); toast('Opened "' + (r.name || 'project') + '".' + note, note ? 4500 : 2500);
}
async function minePanel() {
  const list = await listMine(), d = $('#dlg'), fmt = t => new Date(t).toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ' ' + new Date(t).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  d.innerHTML = `<div class="dlg" style="width:100%"><header><h2>My projects</h2><button class="btn sm" data-x="close">Close</button></header>
  <div class="dlgbody">
    <div class="sec"><h3>Save this video</h3><div class="row"><input type="text" id="mineName" value="${esc(S.p.name || 'My cartoon')}" aria-label="Project name" style="flex:1;min-width:140px"><button class="btn primary" id="mineSave">${S.p.pid ? 'Save changes' : 'Save'}</button>${S.p.pid ? '<button class="btn" id="mineCopy">Save as copy</button>' : ''}</div>
    <p class="hint" style="margin:6px 0 0">Saved inside this browser, so you can keep many videos and come back to any of them. To move a video to another computer, use <b>Save file</b>.</p></div>
    <div class="sec"><h3>Saved videos (${list.length})</h3>${list.length ? '<div class="minelist">' + list.map(r => `<div class="mine${r.id === S.p.pid ? ' cur' : ''}" data-id="${esc(r.id)}"><img alt="" src="${r.thumb || ''}"><div class="mi"><b>${esc(r.name)}</b><span>${r.scenes} scene${r.scenes === 1 ? '' : 's'} · ${fmtT(r.dur)} · ${fmt(r.updated)}</span></div><div class="row"><button class="btn sm primary" data-m="open">${r.id === S.p.pid ? 'Reload' : 'Open'}</button><button class="btn sm" data-m="dup">Copy</button><button class="btn sm danger" data-m="del">Delete</button></div></div>`).join('') + '</div>' : '<p class="hint">Nothing saved yet. Press Save above.</p>'}</div>
  </div>
  <footer><button class="btn" id="mineNew">New blank video</button><button class="btn" data-x="close">Close</button></footer></div>`;
  if (!d.open) d.showModal();
  $('#mineSave').onclick = async () => { const n = $('#mineName').value.trim() || 'My cartoon'; await saveToMine(n); toast('Saved "' + n + '"'); minePanel(); };
  const cp = $('#mineCopy'); if (cp) cp.onclick = async () => { const n = ($('#mineName').value.trim() || 'My cartoon'); await saveToMine(n + (n.endsWith(' copy') ? '' : ' copy'), true); toast('Saved as a copy'); minePanel(); };
  $('#mineNew').onclick = async () => { closeDlg(); await newBlank(); };
  d.querySelectorAll('.mine').forEach(row => row.addEventListener('click', async e => {
    const b = e.target.closest('button[data-m]'); if (!b) return; const id = row.dataset.id;
    if (b.dataset.m === 'open') await openMine(id);
    else if (b.dataset.m === 'dup') { const r = await idbGet('proj:' + id); if (r) { const nid = uid(), cpy = JSON.parse(JSON.stringify(r.p)); cpy.pid = nid; cpy.name = r.name + ' copy'; await idbPut('proj:' + nid, { ...r, id: nid, name: cpy.name, updated: Date.now(), p: cpy }); toast('Copied'); minePanel(); } }
    else if (b.dataset.m === 'del') {
      if (!b.dataset.sure) { b.dataset.sure = '1'; b.textContent = 'Really delete?'; setTimeout(() => { if (b.isConnected) { delete b.dataset.sure; b.textContent = 'Delete'; } }, 3500); return; }
      await idbDel('proj:' + id); if (S.p.pid === id) delete S.p.pid;
      const keep = new Set(assetIdsOf(S.p)); (await listMine()).forEach(r => assetIdsOf(r.p).forEach(a => keep.add(a)));
      for (const k of await idbKeys()) if (typeof k === 'string' && k.startsWith('asset:') && !keep.has(k.slice(6))) await idbDel(k);
      toast('Deleted'); minePanel();
    }
  }));
}
$('#btnMine').addEventListener('click', () => { if (S.playing) stopPlay(); minePanel(); });
$('#btnNew').addEventListener('click', () => { if (S.playing) stopPlay(); newBlank(); });

/* ---- export ---- */
let EXP = null;
function pickMime() {
  const c = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp9,opus', 'video/webm'];
  return window.MediaRecorder ? c.find(t => MediaRecorder.isTypeSupported(t)) || '' : '';
}
function exportDialog() {
  if (!window.MediaRecorder || !stage.captureStream) { toast('This browser cannot record video. Try Chrome or Edge.', 4500); return; }
  if (S.playing) stopPlay();
  const d = $('#dlg'), mime = pickMime(), ext = mime.startsWith('video/mp4') ? 'MP4' : 'WebM';
  d.innerHTML = `<div class="dlg" style="width:100%"><header><h2>Export video</h2><button class="btn sm" data-x="close">Close</button></header>
  <div class="dlgbody" id="expBody"><p style="margin-top:0">This plays your cartoon once and records it as a <b>${ext}</b> file at 30 frames per second. It takes as long as the video itself. Keep this tab open and in front while it records.</p>
  <div class="field"><label for="expRange">What to export</label><select id="expRange"><option value="all">Whole video (${fmtT(totalDur())})</option><option value="one">Only this scene: ${esc(scene().name)} (${fmtT(scene().dur)})</option></select></div>
  <div class="field"><label for="expFmt">Shape</label><select id="expFmt"><option value="land">Landscape 16:9 (YouTube, Facebook)</option><option value="bars">Vertical 9:16, full scene with blurred bars (Reels, Shorts, TikTok)</option><option value="crop">Vertical 9:16, zoomed in on whoever is talking</option></select></div>
  <div class="field" id="expTitleF" hidden><label for="expTitle">Title on top (optional)</label><input type="text" id="expTitle" placeholder="Shown above the picture"></div>
  <p class="hint">Computer-voice previews are not recorded. Recorded and uploaded voices, sound effects and music are.</p></div>
  <footer><button class="btn" data-x="close">Cancel</button><button class="btn primary" id="expGo">Start recording</button></footer></div>`;
  $('#expFmt').onchange = () => { $('#expTitleF').hidden = $('#expFmt').value !== 'bars'; };
  d.showModal(); $('#expGo').onclick = () => startExport(mime, ext, $('#expRange').value, $('#expFmt').value, $('#expTitle').value.trim());
}
function startExport(mime, ext, range, fmt, title) {
  range = range || 'all'; fmt = fmt || 'land'; const mp = S.p.music.preset; if (mp && !S.p.music.asset && !MUS[mp]) { buildMusic(mp).then(() => startExport(mime, ext, range, fmt, title)); return; }
  ensureAudio(); const chunks = []; S.exporting = true;
  S.exportOne = range === 'one'; const g0 = S.exportOne ? sceneStart(S.si) : 0, gEnd = S.exportOne ? g0 + scene().dur : totalDur();
  S.vx = null; let src = stage;
  if (fmt !== 'land') { const cv = document.createElement('canvas'); cv.width = 720; cv.height = 1280; S.vx = { canvas: cv, ctx: cv.getContext('2d'), mode: fmt, title: title || '', fx: W / 2 }; src = cv; }
  setG(g0); S.stopAt = S.exportOne ? gEnd : null; refreshAll();
  /* captureStream(0) + requestFrame(): the picture is sent at an even 30 fps from tick(), not only when the canvas happens to change (that gave uneven frame times and a stuttering file) */
  const vs = src.captureStream(0); S.vt = vs.getVideoTracks()[0]; if (!S.vt || !S.vt.requestFrame) { S.vt = null; vs.getTracks().forEach(t => vs.removeTrack(t)); vs.addTrack(src.captureStream(30).getVideoTracks()[0]); } S.vtLast = 0;
  const tracks = [...vs.getVideoTracks(), ...A.rec.stream.getAudioTracks()], ms = new MediaStream(tracks);
  let mr; try { mr = new MediaRecorder(ms, mime ? { mimeType: mime, videoBitsPerSecond: 5e6 } : {}); } catch (e) { S.exporting = false; S.exportOne = false; S.vx = null; S.stopAt = null; toast('Recording could not start'); return; }
  EXP = { mr, cancelled: false };
  const done = () => { S.exporting = false; S.exportOne = false; S.vx = null; S.vt = null; S.stopAt = null; refreshAll(); drawStage(); };
  mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  mr.onstop = () => { clearInterval(EXP.iv); const cancelled = EXP.cancelled; EXP = null; const tag = (fmt === 'land' ? '' : '-vertical') + (range === 'one' ? '-scene' : ''); done(); if (cancelled) return; finishExport(new Blob(chunks, { type: (mime || 'video/webm').split(';')[0] }), ext.toLowerCase(), tag); };
  $('#expBody').innerHTML = `<p style="margin-top:0">Recording... <b id="expPct">0%</b></p><div class="prog"><i id="expBar"></i></div><p class="hint">Do not switch tabs until it finishes.</p>`;
  $('#dlg').querySelector('footer').innerHTML = '<button class="btn danger" id="expCancel">Cancel</button>'; $('#expCancel').onclick = cancelExport;
  mr.start(500); S.onEnd = () => setTimeout(() => { if (EXP && mr.state !== 'inactive') mr.stop(); }, 400); play();
  EXP.iv = setInterval(() => { const p = clamp(Math.round(100 * (gTime() - g0) / Math.max(.1, gEnd - g0)), 0, 100); const b = $('#expBar'); if (b) { b.style.width = p + '%'; $('#expPct').textContent = p + '%'; } }, 250);
}
function cancelExport() { if (!EXP) { closeDlg(); return; } EXP.cancelled = true; S.onEnd = null; S.stopAt = null; if (S.playing) stopPlay(); try { EXP.mr.stop(); } catch (e) { /* already stopped */ } closeDlg(); toast('Export cancelled'); }
function finishExport(blob, ext, tag) {
  const url = URL.createObjectURL(blob), name = safeName() + (tag || '') + '.' + ext;
  $('#dlg').innerHTML = `<div class="dlg"><header><h2>Your video is ready</h2><button class="btn sm" data-x="close">Close</button></header><div class="dlgbody"><video controls src="${url}" style="width:100%"></video><p class="hint">${(blob.size / 1048576).toFixed(1)} MB, ${ext.toUpperCase()}. ${ext === 'webm' ? 'WebM plays in Chrome, Edge, Firefox and VLC. Most phones and Facebook accept it too; if one does not, convert it with CapCut or a free converter.' : 'This MP4 works on phones, Facebook and YouTube.'}</p></div><footer><button class="btn" data-x="close">Close</button><button class="btn primary" id="expSave">Download ${esc(name)}</button></footer></div>`;
  if (!$('#dlg').open) $('#dlg').showModal(); $('#expSave').onclick = () => saveFile(blob, name);
}
$('#btnExport').addEventListener('click', exportDialog);

/* ---- start ---- */
function sampleProject() {
  const p = newProject(); p.name = 'My first cartoon'; const sc = p.scenes[0]; sc.name = 'Scene 1'; sc.dur = 8; sc.fadeIn = true;
  const base = c => ({ ...defaultChar(), ...c.c });
  const a = mkObj('char', 'Rahim', { char: base(CHAR_PRESETS[0]) }, 330, GROUND), b = mkObj('char', 'Karim Chacha', { char: base(CHAR_PRESETS[2]) }, 930, GROUND);
  a.keys = [mkKey(0, -150, GROUND, 1, 0, 1, 'linear'), mkKey(2.5, 360, GROUND, 1, 0, 1, 'linear')]; a.states.push({ t: 2.5, expr: 'happy', pose: 'wave' });
  b.flip = true; b.autoFace = false; b.states.push({ t: 3, expr: 'laugh', pose: 'stand' });
  const tree = mkObj('prop', 'Palm', { key: 'palm' }, 140, 650), sun = mkObj('prop', 'Sun', { key: 'sun' }, 1110, 190);
  const tt = mkObj('text', 'Title', { text: { str: 'আমার প্রথম কার্টুন', size: 84, color: '#ffffff', bold: true, outline: true } }, W / 2, 120);
  sc.objs.push(sun, tree, b, a, tt); sc.bg = { type: 'preset', id: 'village', color: '#bfe6f5', asset: null };
  sc.clips.push({ id: uid(), type: 'voice', objId: a.id, start: 2.8, dur: 2.2, asset: null, text: 'চাচা, আসসালামু আলাইকুম!', tts: false, vol: 1 }, { id: uid(), type: 'voice', objId: b.id, start: 5.2, dur: 2.3, asset: null, text: 'ওয়ালাইকুম আসসালাম বাবা!', tts: false, vol: 1 });
  return p;
}
async function boot() {
  S.p = sampleProject(); setPlayIcon(); updateUndoBtns();
  let restored = false; try { restored = await Promise.race([loadAutosave(), new Promise(r => setTimeout(() => r(false), 1500))]); } catch (e) { restored = false; }
  if (!restored) { S.p = sampleProject(); S.si = 0; }
  $('#pname').value = S.p.name; S.sel = null; renderLibrary(); refreshAll();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawStage);
}
boot();
