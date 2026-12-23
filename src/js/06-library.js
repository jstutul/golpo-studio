/* ===== Library panel, character builder, scene helpers ===== */
const TABS = { chars: 'Characters', props: 'Props', bgs: 'Backgrounds', horror: 'Horror', media: 'Sound', text: 'Text' };
function renderLibTabs() {
  const el = $('#libTabs'); el.innerHTML = Object.entries(TABS).map(([k, v]) => `<button data-tab="${k}" class="${S.tab === k ? 'on' : ''}">${v}</button>`).join('');
}
function thumb(kind, item, extra) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d');
  if (kind === 'bg') { cv.width = 192; cv.height = 108; ctx.scale(.15, .15); item.draw(ctx, W, H, 0); }
  else { cv.width = cv.height = 144; ctx.translate(72, 136); if (kind === 'char') { ctx.scale(.42, .42); drawChar(ctx, item, { t: 0, expr: 'happy' }); } else { const s = Math.min(120 / item.w, 126 / item.h); ctx.scale(s, s); item.draw(ctx, 0); } }
  return cv;
}
function renderLibrary() {
  renderLibTabs(); const el = $('#libBody'); el.innerHTML = ''; const add = h => { const d = document.createElement('div'); d.innerHTML = h; el.appendChild(d.firstElementChild); return el.lastElementChild; };
  const grid = (cls) => { const g = document.createElement('div'); g.className = 'grid'; if (cls) g.dataset.cls = cls; return g; };
  const tile = (label, cv, fn, cls) => { const b = document.createElement('button'); b.className = 'tile ' + (cls || ''); b.appendChild(cv); const s = document.createElement('span'); s.textContent = label; b.appendChild(s); b.addEventListener('click', fn); return b; };
  if (S.tab === 'chars') {
    add('<p class="hint" style="margin:0 0 10px">Click a character to put it on the stage. Make your own with the builder.</p>');
    const nb = add('<button class="btn primary" style="width:100%;margin-bottom:12px">Design new character</button>'); nb.addEventListener('click', () => openBuilder(null));
    const GROUPS = [[undefined, 'Everyday people'], ['family', 'Family'], ['work', 'At work'], ['school', 'School and sport']];
    GROUPS.forEach(([gk, label]) => {
      const list = CHAR_PRESETS.filter(p => p.grp !== 'horror' && p.grp2 === gk); if (!list.length) return;
      add('<div class="sec" style="margin-top:6px"><h3>' + label + '</h3></div>');
      const g = grid(); list.forEach(p => g.appendChild(tile(p.name, thumb('char', { ...defaultChar(), ...p.c }), () => addChar({ ...defaultChar(), ...p.c }, p.name)))); el.appendChild(g);
    });
  } else if (S.tab === 'props') {
    const mineP = PROPS.filter(p => p.grp === 'mine'); add('<div class="sec"><h3>My designs</h3><button class="btn sm" data-a="dm">Design a prop</button></div>').querySelector('[data-a=dm]').addEventListener('click', () => designMaker('prop'));
    if (mineP.length) { const gm = grid(); mineP.forEach(p => gm.appendChild(tile(p.name, thumb('prop', p), () => addProp(p)))); el.appendChild(gm); }
    add('<div class="sec" style="margin-top:10px"><h3>Ready props</h3></div>');
    const g = grid(); PROPS.filter(p => p.grp !== 'horror' && p.grp !== 'mine').forEach(p => g.appendChild(tile(p.name, thumb('prop', p), () => addProp(p)))); el.appendChild(g);
  } else if (S.tab === 'bgs') {
    add('<p class="hint" style="margin:0 0 10px">Sets the background for the current scene.</p>');
    const mineB = BGS.filter(b => b.grp === 'mine'); add('<div class="sec"><h3>My designs</h3><button class="btn sm" data-a="dmb">Design a background</button></div>').querySelector('[data-a=dmb]').addEventListener('click', () => designMaker('bg'));
    if (mineB.length) { const gm = grid(); gm.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))'; mineB.forEach(b => gm.appendChild(tile(b.name, thumb('bg', b), () => { commit(); scene().bg = { type: 'preset', id: b.id, color: '#bfe6f5', asset: null }; refreshAll(); }, 'bg'))); el.appendChild(gm); }
    add('<div class="sec" style="margin-top:10px"><h3>Ready backgrounds</h3></div>');
    const g = grid(); g.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))';
    BGS.filter(b => b.grp !== 'horror' && b.grp !== 'mine').forEach(b => g.appendChild(tile(b.name, thumb('bg', b), () => { commit(); scene().bg = { type: 'preset', id: b.id, color: '#bfe6f5', asset: null }; refreshAll(); }, 'bg'))); el.appendChild(g);
    const u = add('<div class="sec" style="margin-top:14px"><h3>Your own</h3><div class="row"><button class="btn sm" data-a="bgimg">Upload picture</button><label class="row hint" style="gap:6px">Solid colour <input type="color" id="bgcol" value="#bfe6f5" aria-label="Background colour"></label></div></div>');
    u.querySelector('[data-a=bgimg]').addEventListener('click', () => pickFile('image/*', async f => { const a = await addAsset('image', f, f.name); commit(); scene().bg = { type: 'image', id: '', color: '#000', asset: a.id }; refreshAll(); }));
    u.querySelector('#bgcol').addEventListener('input', e => { scene().bg = { type: 'color', id: '', color: e.target.value, asset: null }; drawStage(); });
    u.querySelector('#bgcol').addEventListener('change', () => { markDirty(); });
  } else if (S.tab === 'horror') {
    add('<p class="hint" style="margin:0 0 8px">Tantrik, ghosts, jinn and haunted places. Add mood effects (fog, lightning, dark edges) in the Scene panel and scary sounds in the Sound tab.</p>');
    add('<div class="sec"><h3>Characters</h3></div>'); const gc = grid(); CHAR_PRESETS.filter(p => p.grp === 'horror').forEach(p => gc.appendChild(tile(p.name, thumb('char', { ...defaultChar(), ...p.c }), () => addChar({ ...defaultChar(), ...p.c }, p.name)))); el.appendChild(gc);
    add('<div class="sec" style="margin-top:12px"><h3>Spooky props</h3></div>'); const gp = grid(); PROPS.filter(p => p.grp === 'horror').forEach(p => gp.appendChild(tile(p.name, thumb('prop', p), () => addProp(p)))); el.appendChild(gp);
    add('<div class="sec" style="margin-top:12px"><h3>Scary backgrounds</h3></div>'); const gb = grid(); gb.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))';
    BGS.filter(b => b.grp === 'horror').forEach(b => gb.appendChild(tile(b.name, thumb('bg', b), () => { commit(); scene().bg = { type: 'preset', id: b.id, color: '#000', asset: null }; refreshAll(); }, 'bg'))); el.appendChild(gb);
  } else if (S.tab === 'media') {
    const mq = add(`<div class="sec"><h3>Pictures</h3><p class="hint" style="margin:0 0 8px">Add your own PNG, SVG, JPG or WebP. Cut-out characters with a see-through background look best.</p><button class="btn sm" data-a="img">Upload picture</button> <button class="btn sm" data-a="frames">Upload animation frames</button>
    <p class="hint" style="margin:8px 0 4px">Animation frames: pick many pictures at once (for example frame1.svg, frame2.svg ... from a Flash export). They play one after another like a flip book.</p>
    <details style="margin-top:6px"><summary class="hint" style="cursor:pointer">Paste SVG code</summary><textarea id="svgCode" aria-label="SVG code" placeholder="&lt;svg ...&gt; ... &lt;/svg&gt;" style="margin-top:6px;min-height:90px"></textarea><button class="btn sm" data-a="svgpaste" style="margin-top:6px">Add this SVG</button></details></div>`);
    mq.querySelector('[data-a=img]').addEventListener('click', () => pickFile('image/*,.svg', f => addImageObj(f)));
    mq.querySelector('[data-a=frames]').addEventListener('click', () => pickFiles('image/*,.svg', fs => addFrameObj(fs)));
    mq.querySelector('[data-a=svgpaste]').addEventListener('click', () => { const t = mq.querySelector('#svgCode').value.trim(); if (!/<svg[\s>]/i.test(t)) { toast('That does not look like SVG code (it should start with <svg).'); return; } addImageObj(new File([t], 'Pasted SVG.svg', { type: 'image/svg+xml' })); });
    const sf = add('<div class="sec"><h3>Sound effects</h3><p class="hint" style="margin:0 0 8px">Click to hear it and place it at the playhead.</p><div class="chips" id="sfxChips"></div></div>');
    Object.entries(SFX_NAMES).forEach(([k, v]) => { const b = document.createElement('button'); b.className = 'chip'; b.textContent = v; b.addEventListener('click', () => addSfx(k)); sf.querySelector('#sfxChips').appendChild(b); });
    const m = S.p.music, ma = m.asset && S.assets.get(m.asset);
    const bm = add(`<div class="sec"><h3>Built-in music</h3><div class="chips">${[['', 'None'], ['horror', 'Horror drone'], ['happy', 'Happy'], ['sad', 'Sad']].map(([k, v]) => `<button class="chip ${((m.preset || '') === k && !m.asset) ? 'on' : ''}" data-mp="${k}">${v}</button>`).join('')}</div><p class="hint" style="margin:6px 0 0">Loops under the whole video. Set the volume below.</p></div>`);
    bm.querySelectorAll('[data-mp]').forEach(b => b.addEventListener('click', async () => { commit(); S.p.music.preset = b.dataset.mp || null; S.p.music.asset = null; renderLibrary(); if (b.dataset.mp) { await buildMusic(b.dataset.mp); previewMusic(b.dataset.mp); } }));
    const mu = add(`<div class="sec"><h3>Your own music</h3><p class="hint" style="margin:0 0 8px">${ma ? esc(ma.name) : 'No music yet. Upload an MP3 or WAV; it loops under the whole video.'}</p><div class="row"><button class="btn sm" data-a="mus">${ma ? 'Replace' : 'Upload music'}</button>${ma ? '<button class="btn sm danger" data-a="nomus">Remove</button>' : ''}</div><div class="field" style="margin-top:8px"><label for="musvol">Volume</label><input type="range" id="musvol" min="0" max="1" step="0.05" value="${m.vol}"></div></div>`);
    mu.querySelector('[data-a=mus]').addEventListener('click', () => pickFile('audio/*', async f => { const a = await addAsset('audio', f, f.name); if (a.err) { toast('Could not read that audio file'); return; } commit(); S.p.music.asset = a.id; renderLibrary(); }));
    const nm = mu.querySelector('[data-a=nomus]'); if (nm) nm.addEventListener('click', () => { commit(); S.p.music.asset = null; renderLibrary(); });
    mu.querySelector('#musvol').addEventListener('input', e => { S.p.music.vol = +e.target.value; markDirty(); });
  } else {
    const t = add('<div class="sec"><h3>Text on screen</h3><p class="hint" style="margin:0 0 8px">Titles, captions, the name of the episode. Bangla works.</p><button class="btn primary sm" data-a="t1">Add title</button> <button class="btn sm" data-a="t2">Add caption</button></div>');
    t.querySelector('[data-a=t1]').addEventListener('click', () => addText('এখানে শিরোনাম', 96, 190));
    t.querySelector('[data-a=t2]').addEventListener('click', () => addText('ছোট লেখা', 52, 640));
  }
}
function pickFiles(accept, cb) {
  const inp = $('#fileAny'); inp.accept = accept; inp.value = ''; inp.multiple = true;
  inp.onchange = () => { const fs = [...(inp.files || [])]; inp.multiple = false; if (fs.length) Promise.resolve(cb(fs)).catch(e => toast('Could not open those files')); }; inp.click();
}
function pickFile(accept, cb) {
  const inp = $('#fileAny'); inp.accept = accept; inp.value = ''; inp.multiple = false; inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) Promise.resolve(cb(f)).catch(e => toast('Could not open that file')); }; inp.click();
}

/* ---- adding things ---- */
function placeX() { const n = scene().objs.filter(o => o.kind === 'char').length; return [W / 2, 360, 920, 180, 1100, 640][n % 6] || W / 2; }
function addObj(o) { commit(); scene().objs.push(o); S.sel = o.id; S.selKey = null; S.selClip = null; refreshAll(); markDirty(); }
function addChar(c, name) { addObj(mkObj('char', name || 'Character', { char: JSON.parse(JSON.stringify(c)) }, placeX(), GROUND)); }
function addProp(p) {
  const pos = { sun: [1120, 190], cloud: [320, 160], star: [W / 2, 300], heart: [W / 2, 300], board: [W / 2, GROUND], moon: [1060, 250], wallclock: [W / 2, 220], flybird: [W / 2, 230], fish: [W / 2, 480], balloon: [W / 2, GROUND], lamppost: [W / 2, GROUND], bloodmoon: [640, 260], nightbat: [640, 260], cobweb: [200, 200], fan: [W / 2, 130], nimboo: [W / 2, 200], mamdo: [W / 2, GROUND], shakchunni: [W / 2, GROUND], kobondho: [W / 2, GROUND] }[p.id] || [W / 2, GROUND];
  const o = mkObj('prop', p.name, { key: p.id }, pos[0], pos[1]); addObj(o);
}
function addText(str, size, y) { addObj(mkObj('text', 'Text', { text: { str, size, color: '#ffffff', bold: true, outline: true } }, W / 2, y)); }
async function addImageObj(f) {
  const a = await addAsset('image', f, f.name), nw = a.img.naturalWidth || 300, nh = a.img.naturalHeight || 300, k = (isSvgFile(f, f.name) ? 320 : Math.min(320, Math.max(nw, nh))) / Math.max(nw, nh);
  addObj(mkObj('image', f.name.replace(/\.[^.]+$/, ''), { asset: a.id, iw: Math.round(nw * k), ih: Math.round(nh * k) }, W / 2, GROUND));
}
function addSfx(name) {
  previewSfx(name); commit(); const sc = scene(), d = Math.round(A.sfx[name].duration * 20) / 20;
  const c = { id: uid(), type: 'sfx', sfx: name, start: snapT(S.t), dur: d, vol: 1, text: '' }; sc.clips.push(c); S.selClip = c.id; refreshAll(); markDirty();
}

/* ---- character builder ---- */
let BLD = null;
function chipsHTML(map, cur, key) { return '<div class="chips">' + Object.entries(map).map(([k, v]) => `<button class="chip ${cur === k ? 'on' : ''}" data-b="${key}" data-v="${k}">${esc(v)}</button>`).join('') + '</div>'; }
function swHTML(arr, cur, key) { return '<div class="sw">' + arr.map(c => `<button style="background:${c}" class="${cur === c ? 'on' : ''}" data-b="${key}" data-v="${c}" aria-label="${c}"></button>`).join('') + `<input type="color" value="${cur}" data-bc="${key}" aria-label="Custom colour"></div>`; }
function openBuilder(obj) {
  const d = $('#dlg'); BLD = { obj, c: obj ? JSON.parse(JSON.stringify(obj.char)) : defaultChar(), name: obj ? obj.name : 'My character', expr: 'happy', t0: performance.now(), raf: 0 };
  d.innerHTML = `<div class="dlg"><header><h2>${obj ? 'Edit character' : 'Design a character'}</h2><button class="btn sm" data-x="close">Close</button></header>
  <div class="dlgbody"><div class="builder"><div><canvas id="bpv" width="360" height="480" aria-label="Character preview"></canvas>
  <div class="chips" style="margin-top:8px;justify-content:center" id="bexpr"></div></div><div id="bopts"></div></div></div>
  <footer><button class="btn" data-x="close">Cancel</button><button class="btn primary" data-x="ok">${obj ? 'Apply changes' : 'Add to stage'}</button></footer></div>`;
  d.showModal(); renderBuilderOpts(); builderLoop();
}
function renderBuilderOpts() {
  const c = BLD.c, o = $('#bopts');
  const dress = c.top === 'dress' || c.top === 'saree';
  o.innerHTML = `<div class="sec"><h3>Name</h3><input type="text" id="bname" value="${esc(BLD.name)}" aria-label="Character name"></div>
  <div class="sec"><h3>Skin</h3>${swHTML(SKIN, c.skin, 'skin')}</div>
  <div class="sec"><h3>Body</h3>${chipsHTML({ normal: 'Normal', kid: 'Child', big: 'Big', thin: 'Thin' }, c.body, 'body')}</div>
  <div class="sec"><h3>Hair style</h3>${chipsHTML(HAIRS, c.hair, 'hair')}<div style="margin-top:7px">${swHTML(HAIRC, c.hairC, 'hairC')}</div></div>
  <div class="sec"><h3>Eyes</h3>${chipsHTML({ round: 'Round', big: 'Big', dot: 'Dots' }, c.eyes, 'eyes')}</div>
  <div class="sec"><h3>Clothes</h3>${chipsHTML(TOPS, c.top, 'top')}<div style="margin-top:7px">${swHTML(CLOTHC, c.topC, 'topC')}</div>
    <p class="hint" style="margin:8px 0 5px">Trim colour (collar, border, cap)</p>${swHTML(CLOTHC, c.col2, 'col2')}</div>
  <div class="sec"><h3>Bottom wear</h3>${dress ? '<p class="hint">Covered by the outfit.</p>' : chipsHTML(BOTTOMS, c.bottom, 'bottom') + '<div style="margin-top:7px">' + swHTML(CLOTHC, c.botC, 'botC') + '</div>'}</div>
  <div class="sec"><h3>Shoes</h3>${swHTML(['#2a2a2a', '#6b4423', '#b23a48', '#f2f2f2', '#3f7fd9'], c.shoes, 'shoes')}</div>
  <div class="sec"><h3>Extras</h3><div class="chips">${[['glasses', 'Glasses'], ['beard', 'Beard'], ['mustache', 'Moustache'], ['cap', 'Cap'], ['topi', 'Prayer cap'], ['lash', 'Eyelashes'], ['shawl', 'Chador / shawl'], ['shawlHead', 'Cover head']].map(([k, v]) => `<button class="chip ${c[k] ? 'on' : ''}" data-tg="${k}">${v}</button>`).join('')}</div>${c.shawl || c.shawlHead ? '<p class="hint" style="margin:8px 0 5px">Chador colour</p>' + swHTML(CLOTHC, c.shawlC || '#ffffff', 'shawlC') : ''}</div>`;
  $('#bexpr').innerHTML = Object.entries(EXPRS).map(([k, v]) => `<button class="chip ${BLD.expr === k ? 'on' : ''}" data-be="${k}">${v}</button>`).join('');
}
function builderLoop() {
  const cv = $('#bpv'); if (!cv || !BLD) return; const ctx = cv.getContext('2d'), t = (performance.now() - BLD.t0) / 1000;
  ctx.clearRect(0, 0, cv.width, cv.height); ctx.save(); ctx.translate(180, 448); ctx.scale(1.3, 1.3);
  ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.beginPath(); ctx.ellipse(0, 6, 62, 10, 0, 0, 7); ctx.fill();
  drawChar(ctx, BLD.c, { t, expr: BLD.expr, pose: BLD.expr === 'happy' ? 'wave' : 'stand', mouth: BLD.expr === 'laugh' ? .6 : 0 }); ctx.restore();
  BLD.raf = requestAnimationFrame(builderLoop);
}
function closeBuilder() { if (BLD) cancelAnimationFrame(BLD.raf); BLD = null; $('#dlg').close(); }
$('#dlg').addEventListener('click', e => {
  const t = e.target.closest('button,input'); if (!t || !BLD) { if (t && t.dataset.x === 'close') closeDlg(); return; }
  const d = t.dataset;
  if (d.x === 'close') { closeBuilder(); return; }
  if (d.x === 'ok') {
    const name = ($('#bname').value || 'Character').trim();
    if (BLD.obj) { commit(); BLD.obj.char = BLD.c; BLD.obj.name = name; closeBuilder(); refreshAll(); markDirty(); }
    else { const c = BLD.c; closeBuilder(); addChar(c, name); }
    return;
  }
  if (d.b) { BLD.c[d.b] = d.v; if (d.b === 'top' && (d.v === 'dress' || d.v === 'saree')) BLD.c.bottom = 'none'; renderBuilderOpts(); }
  else if (d.tg) { BLD.c[d.tg] = !BLD.c[d.tg]; if (d.tg === 'topi' && BLD.c.topi) BLD.c.cap = false; if (d.tg === 'cap' && BLD.c.cap) BLD.c.topi = false; renderBuilderOpts(); }
  else if (d.be) { BLD.expr = d.be; renderBuilderOpts(); }
});
$('#dlg').addEventListener('input', e => { const t = e.target; if (BLD && t.dataset.bc) { BLD.c[t.dataset.bc] = t.value; } });
$('#dlg').addEventListener('cancel', () => { if (BLD) { cancelAnimationFrame(BLD.raf); BLD = null; } if (typeof EXP !== 'undefined' && EXP) cancelExport(); });
function closeDlg() { if (BLD) { cancelAnimationFrame(BLD.raf); BLD = null; } $('#dlg').close(); }

/* ---- scene helpers ---- */
function addScene() { commit(); const s = newScene('Scene ' + (S.p.scenes.length + 1)); s.trans = 'fade'; S.p.scenes.push(s); S.si = S.p.scenes.length - 1; S.t = 0; S.sel = null; refreshAll(); markDirty(); }
function dupScene() { commit(); const s = JSON.parse(JSON.stringify(scene())); s.id = uid(); s.name += ' copy'; const idMap = {}; s.objs.forEach(o => { const n = uid(); idMap[o.id] = n; o.id = n; }); s.clips.forEach(c => { c.id = uid(); if (idMap[c.objId]) c.objId = idMap[c.objId]; }); S.p.scenes.splice(S.si + 1, 0, s); S.si++; S.t = 0; S.sel = null; refreshAll(); markDirty(); }
function delScene() { if (S.p.scenes.length < 2) { toast('A video needs at least one scene'); return; } commit(); S.p.scenes.splice(S.si, 1); S.si = Math.max(0, S.si - 1); S.t = 0; S.sel = null; S.selClip = null; refreshAll(); markDirty(); }
function moveScene(d) { const j = S.si + d; if (j < 0 || j >= S.p.scenes.length) return; commit(); const a = S.p.scenes; [a[S.si], a[j]] = [a[j], a[S.si]]; S.si = j; refreshAll(); markDirty(); }
function renderSceneTabs() {
  $('#sceneTabs').innerHTML = S.p.scenes.map((s, i) => `<button data-sc="${i}" class="${i === S.si ? 'on' : ''}">${esc(s.name)}</button>`).join('');
}

/* many pictures -> one animated picture (a flip book) */
async function addFrameObj(files) {
  files = files.filter(f => /^image\//.test(f.type) || /\.svg$/i.test(f.name)).sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  if (!files.length) { toast('Pick picture files (SVG, PNG, JPG or WebP).'); return; }
  if (files.length > 150) { toast('Using the first 150 frames.'); files = files.slice(0, 150); }
  const ids = []; let first = null;
  for (const f of files) { const a = await addAsset('image', f, f.name); if (!a.img.naturalWidth) continue; ids.push(a.id); if (!first) first = a; }
  if (!first) { toast('Could not read those pictures.'); return; }
  const nw = first.img.naturalWidth, nh = first.img.naturalHeight, k = (isSvgFile(files[0], files[0].name) ? 320 : Math.min(320, Math.max(nw, nh))) / Math.max(nw, nh);
  const base = files[0].name.replace(/\.[^.]+$/, '').replace(/[\s_-]*\d+$/, '') || 'Animation';
  addObj(mkObj('image', base, { asset: ids[0], frames: ids, fps: 12, loop: true, iw: Math.round(nw * k), ih: Math.round(nh * k) }, W / 2, GROUND));
  toast(ids.length + ' frames added. Press play to see it move. Change the speed in the right panel.');
}
