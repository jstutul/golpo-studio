/* ===== Inspector: scene settings, object settings, actions, dialogue ===== */
const ACTIONS = {
  enterL: ['Enter from left', 'Slides in from off-screen on the left to where it is now.'],
  enterR: ['Enter from right', 'Slides in from the right.'],
  exitL: ['Exit left', 'Walks off the left edge.'],
  exitR: ['Exit right', 'Walks off the right edge.'],
  walkL: ['Walk left 300', 'Moves 300 px to the left over 2 seconds.'],
  walkR: ['Walk right 300', 'Moves 300 px to the right over 2 seconds.'],
  runL: ['Run left 600', 'Runs 600 px to the left in 1.5 seconds.'],
  runR: ['Run right 600', 'Runs 600 px to the right in 1.5 seconds.'],
  jump: ['Jump', 'Hops up and lands.'],
  bounce: ['Bounce x3', 'Three small hops.'],
  grow: ['Pop bigger', 'Quick grow with overshoot.'],
  shake: ['Shake', 'Quick side to side wobble.'],
  spin: ['Spin', 'One full turn.'],
  fadeIn: ['Fade in', 'Appears over 1 second.'],
  fadeOut: ['Fade out', 'Disappears over 1 second.']
};
function actionKeys(o, t, name) {
  const cur = evalObj(o, t), k = (dt, p, e) => setKey(o, Math.min(snapT(t + dt), 600), p, e);
  setKey(o, t, {});
  const full = { x: cur.x, y: cur.y, s: cur.s, r: cur.r, o: cur.o };
  switch (name) {
    case 'enterL': case 'enterR': {
      /* wait off-screen until this moment, then walk in */
      const ox = name === 'enterL' ? -170 : W + 170;
      o.keys.forEach(q => { if (q.t < t - .01) q.x = ox; });
      if (t > .01 && !o.keys.some(q => q.t < .01)) o.keys.unshift(mkKey(0, ox, cur.y, cur.s, cur.r, cur.o, 'linear'));
      setKey(o, t, { x: ox }, 'linear'); k(2, full, 'linear'); break;
    }
    case 'exitL': k(2, { x: -170 }, 'linear'); break;
    case 'exitR': k(2, { x: W + 170 }, 'linear'); break;
    case 'walkL': k(2, { x: cur.x - 300 }, 'linear'); break;
    case 'walkR': k(2, { x: cur.x + 300 }, 'linear'); break;
    case 'runL': k(1.5, { x: cur.x - 600 }, 'linear'); break;
    case 'runR': k(1.5, { x: cur.x + 600 }, 'linear'); break;
    case 'jump': k(.3, { y: cur.y - 130 }, 'out'); k(.6, { y: cur.y }, 'in'); break;
    case 'bounce': for (let i = 0; i < 3; i++) { k(i * .5 + .25, { y: cur.y - 70 }, 'out'); k(i * .5 + .5, { y: cur.y }, 'in'); } break;
    case 'grow': k(.35, { s: cur.s * 1.35 }, 'back'); k(.7, { s: cur.s }, 'inout'); break;
    case 'shake': for (let i = 0; i < 6; i++) k((i + 1) * .08, { r: cur.r + (i % 2 ? 7 : -7) }, 'linear'); k(.6, { r: cur.r }, 'linear'); break;
    case 'spin': k(1, { r: cur.r + 360 }, 'inout'); break;
    case 'fadeIn': case 'appear': setKey(o, t, { o: 0 }, 'linear'); k(1, { o: 1 }, 'linear'); break;
    case 'fadeOut': case 'vanish': k(1, { o: 0 }, 'linear'); break;
    case 'shrink': k(2, { s: .05, o: 0 }, 'in'); break;
  }
}
function applyAction(name) {
  const o = selObj(); if (!o) return; commit();
  actionKeys(o, snapT(S.t), name);
  const end = Math.max(...o.keys.map(q => q.t)); if (end > scene().dur) scene().dur = Math.min(120, Math.ceil(end));
  refreshAll(); markDirty();
}
function pasteObj() {
  if (!S.clipObj) { toast('Nothing copied yet. Select an object and press Ctrl+C.'); return; }
  commit(); const n = JSON.parse(JSON.stringify(S.clipObj)); n.id = uid();
  if (S.clipScene === scene().id) { n.name += ' copy'; n.keys.forEach(k => { k.x += 50; }); }
  scene().objs.push(n); S.sel = n.id; S.selKey = null; refreshAll(); markDirty();
}
function copyObj() { const o = selObj(); if (!o) return; S.clipObj = JSON.parse(JSON.stringify(o)); S.clipScene = scene().id; toast('Copied. Open any scene and press Ctrl+V, or use Paste in the scene panel.', 3800); }

function renderInspector() {
  const el = $('#inspBody'), tools = $('#inspTools'), o = selObj(), sc = scene(), clip = S.selClip && sc.clips.find(c => c.id === S.selClip);
  let h = ''; tools.innerHTML = '';
  if (clip) h += clipHTML(clip, sc);
  if (o) {
    $('#inspTitle').textContent = o.kind === 'char' ? 'Character' : o.kind === 'text' ? 'Text' : o.kind === 'image' ? 'Picture' : 'Prop';
    tools.innerHTML = `<button class="ib" data-oa="up" title="Bring forward" aria-label="Bring forward">${ic('up')}</button><button class="ib" data-oa="down" title="Send backward" aria-label="Send backward">${ic('down')}</button><button class="ib" data-oa="flip" title="Flip left/right" aria-label="Flip">${ic('flip')}</button><button class="ib" data-oa="dup" title="Duplicate" aria-label="Duplicate">${ic('copy')}</button><button class="ib" data-oa="del" title="Delete" aria-label="Delete">${ic('trash')}</button>`;
    h += objHTML(o);
  } else { $('#inspTitle').textContent = 'Scene'; h += sceneHTML(sc); }
  el.innerHTML = h; syncInspectorFields();
}
function sceneHTML(sc) {
  const b = sc.bg, i = S.si, n = S.p.scenes.length, m = S.p.music;
  return `<div class="sec"><h3>This scene</h3>
  <div class="field"><label for="scname">Name</label><input type="text" id="scname" data-s="name" value="${esc(sc.name)}"></div>
  <div class="field"><label for="scdur">Length (s)</label><input type="number" id="scdur" data-s="dur" min="1" max="120" step="0.5" value="${sc.dur}"></div>
  <div class="field"><label for="sctr">Starts with</label><select id="sctr" data-s="trans" ${i === 0 ? 'disabled' : ''}>${Object.entries({ none: 'Cut (no effect)', fade: 'Cross-fade', slideL: 'Slide left', slideR: 'Slide right', wipe: 'Wipe', circle: 'Circle reveal', zoom: 'Zoom in' }).map(([k, v]) => `<option value="${k}" ${(sc.trans || 'none') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
  <div class="field"><label>Fade</label><div class="row"><label class="row" style="gap:5px"><input type="checkbox" data-s="fadeIn" ${sc.fadeIn ? 'checked' : ''}> in</label><label class="row" style="gap:5px"><input type="checkbox" data-s="fadeOut" ${sc.fadeOut ? 'checked' : ''}> out</label></div></div>
  <div class="row" style="margin-top:8px"><button class="btn sm" data-sa="dup">Duplicate</button><button class="btn sm" data-sa="left" ${i === 0 ? 'disabled' : ''}>Move earlier</button><button class="btn sm" data-sa="right" ${i === n - 1 ? 'disabled' : ''}>Move later</button><button class="btn sm danger" data-sa="del">Delete scene</button><button class="btn sm" data-sa="paste" ${S.clipObj ? '' : 'disabled'}>Paste object</button></div>
  <p class="hint" style="margin-top:8px">Background: ${b.type === 'preset' ? esc(bgById(b.id).name) : b.type === 'color' ? 'solid colour' : 'your picture'}. Change it in the Backgrounds tab.</p></div>
  <div class="sec"><h3>Camera</h3>
  ${camShotsHTML(sc)}
  <div class="field"><label for="czA">Zoom start</label><input type="number" id="czA" data-cam="zA" min="1" max="3" step="0.1" value="${(sc.cam && sc.cam.zA) || 1}"></div>
  <div class="field"><label for="czB">Zoom end</label><input type="number" id="czB" data-cam="zB" min="1" max="3" step="0.1" value="${(sc.cam && sc.cam.zB) || 1}"></div>
  <div class="field"><label for="cfx">Focus across %</label><input type="number" id="cfx" data-cam="fx" min="0" max="100" step="5" value="${Math.round(((sc.cam && sc.cam.fx != null) ? sc.cam.fx : .5) * 100)}"></div>
  <div class="field"><label for="cfy">Focus down %</label><input type="number" id="cfy" data-cam="fy" min="0" max="100" step="5" value="${Math.round(((sc.cam && sc.cam.fy != null) ? sc.cam.fy : .5) * 100)}"></div>
  <div class="field"><label for="csh">Shake px</label><input type="number" id="csh" data-cam="sh" min="0" max="40" step="1" value="${(sc.cam && sc.cam.sh) || 0}"></div>
  <div class="field"><label for="csa">Shake from s</label><input type="number" id="csa" data-cam="shA" min="0" step="0.5" value="${(sc.cam && sc.cam.shA) || 0}"></div>
  <div class="field"><label for="csb">Shake to s</label><input type="number" id="csb" data-cam="shB" min="0" step="0.5" value="${(sc.cam && sc.cam.shB) || sc.dur}"></div>
  <div class="row" style="margin-bottom:6px"><button class="btn sm" data-camp="zin">Slow zoom in</button><button class="btn sm" data-camp="zout">Zoom out</button><button class="btn sm" data-camp="hit">Shake hit</button><button class="btn sm" data-camp="reset">Reset</button></div>
  <label class="row hint" style="gap:6px"><input type="checkbox" data-campv ${S.camPrev ? 'checked' : ''}> Preview camera (editing pauses)</label>
  <p class="hint" style="margin:6px 0 0">Select a character and press "Camera focus here" to aim the camera at it. Zoom start/end below are used only when the scene has no shots.</p></div>
  <div class="sec"><h3>Mood effects</h3><div class="chips">${Object.entries({ vig: 'Dark edges', fog: 'Fog', light: 'Lightning', rain: 'Rain', red: 'Red tint', flick: 'Flicker' }).map(([k, v]) => `<button class="chip ${sc.fx && sc.fx[k] ? 'on' : ''}" data-fx="${k}">${v}</button>`).join('')}</div></div>
  <div class="sec"><h3>Whole video</h3>
  <div class="field"><label for="subs">Subtitles</label><select id="subs" data-g="subs"><option value="bubble" ${S.p.subs === 'bubble' ? 'selected' : ''}>Speech bubbles</option><option value="bar" ${S.p.subs === 'bar' ? 'selected' : ''}>Bottom bar</option><option value="off" ${S.p.subs === 'off' ? 'selected' : ''}>Off</option></select></div>
  <div class="field"><label for="wmt">Watermark text</label><input type="text" id="wmt" data-wm="text" placeholder="Your channel name" value="${esc((S.p.wm && S.p.wm.text) || '')}"></div>
  <div class="field"><label for="wmp">Watermark place</label><select id="wmp" data-wm="pos">${[['br', 'Bottom right'], ['bl', 'Bottom left'], ['tr', 'Top right'], ['tl', 'Top left']].map(([k, v]) => `<option value="${k}" ${((S.p.wm && S.p.wm.pos) || 'br') === k ? 'selected' : ''}>${v}</option>`).join('')}</select></div>
  <div class="row" style="margin-bottom:8px"><button class="btn sm" data-sa="wmlogo">${S.p.wm && S.p.wm.asset ? 'Change logo' : 'Add logo picture'}</button>${S.p.wm && S.p.wm.asset ? '<button class="btn sm" data-sa="wmclear">Remove logo</button>' : ''}<button class="btn sm" data-sa="srt">Subtitles file (.srt)</button></div>
  <label class="row hint" style="gap:5px;margin-bottom:8px"><input type="checkbox" data-g2="shadow" ${S.p.shadow === false ? '' : 'checked'}> Soft shadow under characters</label>
  <p class="hint" style="margin:0">Total length ${fmtT(totalDur())}. Music: ${m.asset ? 'on' : 'none'}.</p></div>
  <div class="sec"><h3>Dialogue and sounds in this scene</h3>${clipListHTML(sc)}<div class="row" style="margin-top:8px"><button class="btn sm" data-va="scene">Voice this scene's lines</button><button class="btn sm" data-va="all">Voice the whole video</button></div><p class="hint" style="margin:6px 0 0">Gives every written line a computer voice, a different one for each character.</p></div>
  <div class="sec"><h3>How to animate</h3><ol class="hint" style="padding-left:18px;margin:0">
  <li>Click a character or prop on the stage.</li><li>Move the playhead on the timeline to a later second.</li><li>Drag the object to a new spot. A keyframe appears and it glides there.</li>
  <li>Use the action buttons for walking, jumping or fading.</li><li>Pick a face and pose, or add a voice line and the mouth moves by itself.</li></ol></div>`;
}
function clipListHTML(sc) {
  if (!sc.clips.length) return '<p class="hint" style="margin:0">Nothing yet. Select a character and add a line of dialogue.</p>';
  return sc.clips.slice().sort((a, b) => a.start - b.start).map(c => { const o = sc.objs.find(q => q.id === c.objId); return `<div class="cliprow ${S.selClip === c.id ? 'on' : ''}" data-cl="${c.id}"><span>${c.type === 'sfx' ? 'Sound: ' + esc(SFX_NAMES[c.sfx]) : esc((o ? o.name : '?') + ': ' + (c.text || 'voice'))}</span><span class="hint" style="flex:none">${fmtT(c.start)}</span></div>`; }).join('');
}
function objHTML(o) {
  const st = stateAt(o, S.t);
  let h = `<div class="sec"><div class="field"><label for="oname">Name</label><input type="text" id="oname" data-f="name" value="${esc(o.name)}"></div></div>
  <div class="sec"><h3>At <span id="tnow">${fmtT(S.t)}</span></h3>
  <div class="field"><label for="kx">Across</label><input type="number" id="kx" data-k="x" step="5"></div>
  <div class="field"><label for="ky">Down</label><input type="number" id="ky" data-k="y" step="5"></div>
  <div class="field"><label for="ks">Size %</label><input type="number" id="ks" data-k="s" min="10" max="600" step="5"></div>
  <div class="field"><label for="kr">Turn °</label><input type="number" id="kr" data-k="r" step="5"></div>
  <div class="field"><label for="ko">Visible %</label><input type="number" id="ko" data-k="o" min="0" max="100" step="10"></div>
  <div class="field"><label for="kease">Motion</label><select id="kease" data-f="ease">${Object.entries(EASE_NAMES).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
  <p class="hint" id="kmsg" style="margin:0"></p></div>`;
  if (o.kind === 'char') {
    const A0 = actByPose(st.pose), vcur = A0 && (A0.view === 'front' || A0.view === 'back') ? A0.view : (facingFlip(o, S.t) ? 'left' : 'right');
    h += `<div class="sec"><h3>View (which way it faces)</h3><div class="chips">${[['front', 'Front'], ['back', 'Back'], ['left', 'Left'], ['right', 'Right']].map(([k, v]) => `<button class="chip ${vcur === k ? 'on' : ''}" data-vw="${k}" aria-pressed="${vcur === k}">${v}</button>`).join('')}</div>
    <p class="hint" style="margin:6px 0 0">Front and Back change the pose from the playhead on, so it can turn around later. Left and Right show the side of the body and turn the whole character. While it walks, it still shows the walking side view.</p></div>`;
    h += `<div class="sec"><h3>Face from here on</h3><div class="chips">${Object.entries(EXPRS).map(([k, v]) => `<button class="chip ${st.expr === k ? 'on' : ''}" data-st="expr" data-v="${k}">${v}</button>`).join('')}</div></div>
    <div class="sec"><h3>Pose from here on</h3><div class="chips">${Object.entries(POSES).filter(([k]) => !k.startsWith('act_')).map(([k, v]) => `<button class="chip ${st.pose === k ? 'on' : ''}" data-st="pose" data-v="${k}">${v}</button>`).join('')}</div>
    <div class="row" style="margin-top:8px"><button class="btn sm" data-oa="edit">Edit look</button><label class="row hint" style="gap:5px"><input type="checkbox" data-f="autoFace" ${o.autoFace ? 'checked' : ''}> turn to face the way it walks</label></div></div>` + actionSections(o, st);
  }
  if (o.kind === 'text') {
    const t = o.text;
    h += `<div class="sec"><h3>Text</h3><textarea id="otext" data-tx="str" aria-label="Text">${esc(t.str)}</textarea>
    <div class="field" style="margin-top:6px"><label for="tsize">Size</label><input type="number" id="tsize" data-tx="size" min="16" max="260" step="4" value="${t.size}"></div>
    <div class="row"><input type="color" data-tx="color" value="${t.color}" aria-label="Text colour"><label class="row hint" style="gap:5px"><input type="checkbox" data-tx="bold" ${t.bold ? 'checked' : ''}> bold</label><label class="row hint" style="gap:5px"><input type="checkbox" data-tx="outline" ${t.outline ? 'checked' : ''}> outline</label></div></div>`;
  }
  if (o.kind === 'image' && o.frames && o.frames.length > 1) {
    h += `<div class="sec"><h3>Animation (${o.frames.length} frames)</h3>
    <div class="field"><label for="ofps">Speed (frames/s)</label><input type="number" id="ofps" data-fr="fps" min="1" max="60" step="1" value="${o.fps || 12}"></div>
    <label class="row hint" style="gap:5px"><input type="checkbox" data-fr="loop" ${o.loop === false ? '' : 'checked'}> repeat</label>
    <p class="hint" style="margin:6px 0 0">Plays from the start of the scene. Move and scale it like any picture.</p></div>`;
  }
  h += `<div class="sec"><h3>Actions at playhead</h3><div class="act">${Object.entries(ACTIONS).map(([k, v]) => `<button class="btn sm" data-ac="${k}" title="${esc(v[1])}">${v[0]}</button>`).join('')}</div><div class="row" style="margin-top:7px"><button class="btn sm" data-oa="camfocus">Camera focus here</button><button class="btn sm" data-oa="copyobj">Copy object</button></div></div>`;
  if (o.kind === 'char') {
    h += `<div class="sec"><h3>Speak a line</h3>
    <textarea id="dlgText" placeholder="Type what ${esc(o.name)} says (Bangla works)" aria-label="Dialogue text"></textarea>
    <div class="row" style="margin-top:7px"><button class="btn sm" data-d="rec" id="recBtn">${ic('mic')} Record voice</button><button class="btn sm" data-d="up">Upload audio</button><button class="btn sm primary" data-d="add">Add line</button></div>
    <div class="row" style="margin-top:7px"><button class="btn sm primary" data-d="tts">Make voice from text</button></div>
    <p class="hint" style="margin:7px 0 0">"Make voice from text" speaks the line in this character's own computer voice (set below). Or record or upload a real voice. The mouth follows either one.</p></div>`;
    const vc = voiceCfg(o);
    h += `<div class="sec"><h3>Voice of ${esc(o.name)}</h3><div class="chips">${Object.entries(VOICES).map(([k, v]) => `<button class="chip ${vc.preset === k ? 'on' : ''}" data-vp="${k}">${v.name}</button>`).join('')}</div>
    <div class="field" style="margin-top:6px"><label for="vpitch">Pitch</label><input type="range" id="vpitch" data-vf="pitch" min="5" max="99" value="${vc.pitch}"></div>
    <div class="field"><label for="vrate">Speed</label><input type="range" id="vrate" data-vf="rate" min="90" max="260" value="${vc.rate}"></div>
    <div class="row"><button class="btn sm" data-d="vtest">Hear this voice</button></div></div>`;
  }
  return h;
}
function clipHTML(c, sc) {
  const o = sc.objs.find(q => q.id === c.objId);
  if (c.type === 'sfx') return `<div class="sec" style="padding-bottom:10px;border-bottom:1px solid var(--line)"><h3>Sound: ${esc(SFX_NAMES[c.sfx])}</h3>${clipFields(c)}<div class="row"><button class="btn sm" data-ca="play">Preview</button><button class="btn sm danger" data-ca="del">Remove</button><button class="btn sm" data-ca="close">Done</button></div></div>`;
  return `<div class="sec" style="padding-bottom:10px;border-bottom:1px solid var(--line)"><h3>Dialogue${o ? ': ' + esc(o.name) : ''}</h3>
  <textarea data-cf="text" aria-label="Line text">${esc(c.text || '')}</textarea>${clipFields(c)}
  <div class="field"><label for="cfv">Voice style</label><select id="cfv" data-cf="fxv">${Object.entries(VOICE_FX).map(([k, v]) => `<option value="${k}" ${(c.fxv || '') === k ? 'selected' : ''}>${v[0]}</option>`).join('')}</select></div>
  <label class="row hint" style="gap:5px;margin-bottom:8px"><input type="checkbox" data-cf="tts" ${c.tts ? 'checked' : ''}> Computer voice while previewing (not included in the exported video)</label>
  <div class="row"><button class="btn sm" data-ca="play">Preview</button><button class="btn sm danger" data-ca="del">Remove</button><button class="btn sm" data-ca="close">Done</button></div></div>`;
}
function clipFields(c) {
  return `<div class="field"><label>Starts at</label><input type="number" data-cf="start" min="0" step="0.1" value="${r2(c.start)}"></div><div class="field"><label>Lasts</label><input type="number" data-cf="dur" min="0.2" step="0.1" value="${r2(c.dur)}"></div>`;
}
function syncInspectorFields() {
  const o = selObj(); if (!o) return; const ev = evalObj(o, S.t), tn = $('#tnow'); if (tn) tn.textContent = fmtT(S.t);
  const vals = { x: ev.x, y: ev.y, s: ev.s * 100, r: ev.r, o: ev.o * 100 };
  $$('#inspBody [data-k]').forEach(i => { if (document.activeElement !== i) i.value = Math.round(vals[i.dataset.k] * 10) / 10; });
  const key = o.keys.find(k => Math.abs(k.t - S.t) < .025), sel = $('#kease'), msg = $('#kmsg');
  if (sel) { sel.disabled = !key || o.keys.indexOf(key) === 0; if (key) sel.value = key.e || 'linear'; }
  if (msg) msg.textContent = key ? (o.keys.indexOf(key) === 0 ? 'Starting keyframe.' : 'Keyframe here. Motion style is how it travels to this point.') : 'No keyframe here yet. Changing a value or dragging the object adds one.';
}

/* ---- inspector events ---- */
const insp = $('#inspBody');
insp.addEventListener('change', e => {
  const t = e.target, d = t.dataset, o = selObj(), sc = scene();
  if (d.s) { commit(); if (d.s === 'name') sc.name = t.value || 'Scene'; else if (d.s === 'trans') { sc.trans = t.value; }
   else if (d.s === 'dur') { sc.dur = clamp(+t.value || 8, 1, 120); S.t = Math.min(S.t, sc.dur); } else sc[d.s] = t.checked; refreshAll(); markDirty(); }
  else if (d.g) { commit(); S.p[d.g] = t.value; drawStage(); markDirty(); }
  else if (d.wm) { commit(); S.p.wm = S.p.wm || {}; S.p.wm[d.wm] = t.value; drawStage(); markDirty(); }
  else if (d.g2) { commit(); S.p.shadow = t.checked; drawStage(); markDirty(); }
  else if (d.ck) {
    const ks = sc.cam && sc.cam.k, k = ks && ks[+d.i]; if (!k) return; commit(); let v = +t.value;
    if (d.ck === 't') k.t = clamp(snapT(v || 0), 0, sc.dur); else if (d.ck === 'z') k.z = clamp(v || 1, 1, 4); else k.m = clamp(v < 0 ? 0 : v, 0, 10);
    ks.sort((a, b) => a.t - b.t); refreshSel(); markDirty();
  }
  else if (o && d.fr) { commit(); if (d.fr === 'fps') o.fps = clamp(+t.value || 12, 1, 60); else o.loop = t.checked; drawStage(); markDirty(); }
  else if (d.cam) { commit(); sc.cam = sc.cam || {}; let v = +t.value || 0; if (d.cam === 'fx' || d.cam === 'fy') v = clamp(v / 100, 0, 1); else if (d.cam === 'zA' || d.cam === 'zB') v = clamp(v || 1, 1, 3); sc.cam[d.cam] = v; drawStage(); markDirty(); }
  else if (d.campv !== undefined) { S.camPrev = t.checked; if (t.checked && S.sel) { S.sel = null; refreshSel(); } else drawStage(); }
  else if (o && d.k) { commit(); let v = +t.value; if (d.k === 's') v = clamp(v / 100, .1, 6); if (d.k === 'o') v = clamp(v / 100, 0, 1); setKey(o, S.t, { [d.k]: r2(v) }); refreshTL(); markDirty(); }
  else if (o && d.f === 'ease') { const k = o.keys.find(q => Math.abs(q.t - S.t) < .025); if (k) { commit(); k.e = t.value; markDirty(); drawStage(); } }
  else if (o && d.f === 'name') { commit(); o.name = t.value || 'Object'; renderTimeline(); markDirty(); }
  else if (o && d.vf) { commit(); const cur = voiceCfg(o); o.voice = { preset: cur.preset, pitch: cur.pitch, rate: cur.rate, [d.vf]: +t.value }; markDirty(); }
  else if (o && d.f === 'autoFace') { commit(); o.autoFace = t.checked; drawStage(); markDirty(); }
  else if (o && d.tx) { commit(); o.text[d.tx] = t.type === 'checkbox' ? t.checked : (d.tx === 'size' ? clamp(+t.value || 64, 16, 260) : t.value); drawStage(); markDirty(); }
  else if (d.cf) { const c = sc.clips.find(q => q.id === S.selClip); if (!c) return; commit(); if (d.cf === 'text') c.text = t.value; else if (d.cf === 'tts') c.tts = t.checked; else if (d.cf === 'fxv') { c.fxv = t.value || null; const a = c.asset && S.assets.get(c.asset); if (a && a.dur) c.dur = r2(a.dur / rateOf(c)); } else c[d.cf] = Math.max(d.cf === 'dur' ? .2 : 0, +t.value || 0); renderTimeline(); drawStage(); markDirty(); }
});
insp.addEventListener('input', e => {
  if (e.target.dataset.wm === 'text') { S.p.wm = S.p.wm || {}; S.p.wm.text = e.target.value; drawStage(); markDirty(); return; }
  const t = e.target, d = t.dataset, o = selObj(); if (!o) return;
  if (d.tx && t.type !== 'checkbox' && d.tx !== 'size') { o.text[d.tx] = t.value; drawStage(); }
});
insp.addEventListener('click', e => {
  const b = e.target.closest('button,[data-cl]'); if (!b) return; const d = b.dataset, o = selObj(), sc = scene();
  if (d.cl) { S.selClip = d.cl; S.sel = null; refreshSel(); const c = sc.clips.find(q => q.id === d.cl); if (c) seekScene(c.start); return; }
  if (d.sa) { ({ wmlogo: () => pickFile('image/*', async f => { const a = await addAsset('image', f, f.name); commit(); S.p.wm = S.p.wm || {}; S.p.wm.asset = a.id; refreshAll(); markDirty(); }), wmclear: () => { commit(); if (S.p.wm) S.p.wm.asset = null; refreshAll(); markDirty(); }, srt: exportSrt, dup: dupScene, del: delScene, paste: pasteObj, left: () => moveScene(-1), right: () => moveScene(1) })[d.sa](); return; }
  if (d.camp === 'frame') { S.frameMode = !S.frameMode; S.frameRect = null; if (S.frameMode) { S.camPrev = false; S.sel = null; S.selKey = null; S.selClip = null; } stage.style.cursor = S.frameMode ? 'crosshair' : 'default'; refreshSel(); if (S.frameMode) toast('Drag a box on the picture over the part to zoom into.'); return; }
  if (d.camp === 'addfull') { addCamShot(1, .5, .5); return; }
  if (d.camp === 'go' || d.camp === 'del') {
    const ks = sc.cam && sc.cam.k, i = +d.i; if (!ks || !ks[i]) return;
    if (d.camp === 'go') { seekScene(ks[i].t); return; }
    commit(); ks.splice(i, 1); if (!ks.length) delete sc.cam.k; refreshSel(); markDirty(); return;
  }
  if (d.camp) {
    commit(); sc.cam = sc.cam || {};
    if (d.camp === 'zin') { delete sc.cam.k; sc.cam.zA = 1; sc.cam.zB = 1.35; } else if (d.camp === 'zout') { delete sc.cam.k; sc.cam.zA = 1.4; sc.cam.zB = 1; }
    else if (d.camp === 'hit') { sc.cam.sh = 14; sc.cam.shA = snapT(S.t); sc.cam.shB = snapT(S.t) + .6; } else sc.cam = null;
    refreshSel(); markDirty(); return;
  }
  if (d.fx) { commit(); sc.fx = sc.fx || {}; sc.fx[d.fx] = !sc.fx[d.fx]; refreshSel(); markDirty(); return; }
  if (d.ac) { applyAction(d.ac); return; }
  if (d.pair && o) { applyPair(d.pair, o); return; }
  if (d.am) { if (typeof actionMaker === 'function') actionMaker(); return; }
  if (d.vw && o) {
    commit(); const A = actByPose(stateAt(o, S.t).pose), inFB = A && (A.view === 'front' || A.view === 'back');
    if (d.vw === 'front' || d.vw === 'back') setState(o, S.t, { pose: d.vw === 'front' ? 'act_stand_f' : 'act_stand_b' });
    else { if (inFB || stateAt(o, S.t).pose === 'stand') setState(o, S.t, { pose: 'act_stand_s' }); o.autoFace = false; o.flip = d.vw === 'left'; }
    refreshSel(); drawStage(); markDirty(); return;
  }
  if (d.st && o) { commit(); setState(o, S.t, { [d.st]: d.v }); refreshSel(); markDirty(); return; }
  if (d.ca) { clipAction(d.ca); return; }
  if (d.d) { dialogueAction(d.d); return; }
  if (d.vp && o) { commit(); o.voice = { preset: d.vp }; refreshSel(); markDirty(); return; }
  if (d.va) { voiceAllLines(d.va); return; }
});
$('#inspTools').addEventListener('click', e => { const b = e.target.closest('button'); if (b && b.dataset.oa) objAction(b.dataset.oa); });
insp.addEventListener('click', e => { const b = e.target.closest('[data-oa]'); if (b) objAction(b.dataset.oa); });
function objAction(a) {
  const o = selObj(), sc = scene(); if (!o) return;
  if (a === 'edit') { openBuilder(o); return; }
  if (a === 'copyobj') { copyObj(); return; }
  if (a === 'camfocus') { commit(); const ev = evalObj(o, S.t), bx = objBox(o); sc.cam = sc.cam || {}; sc.cam.fx = r2(clamp(ev.x / W, .1, .9)); sc.cam.fy = r2(clamp((ev.y + bx.y0 * ev.s * .55) / H, .2, .8)); if (!sc.cam.zB || sc.cam.zB < 1.2) { sc.cam.zA = sc.cam.zA || 1; sc.cam.zB = 1.5; } toast('Camera will focus on ' + o.name + '. Check it with Preview camera in the scene panel.', 4200); markDirty(); return; }
  commit(); const i = sc.objs.indexOf(o);
  if (a === 'del') { sc.objs.splice(i, 1); sc.clips = sc.clips.filter(c => c.objId !== o.id); S.sel = null; S.selKey = null; }
  else if (a === 'up' && i < sc.objs.length - 1) { sc.objs.splice(i, 1); sc.objs.splice(i + 1, 0, o); }
  else if (a === 'down' && i > 0) { sc.objs.splice(i, 1); sc.objs.splice(i - 1, 0, o); }
  else if (a === 'flip') { const f = facingFlip(o, S.t); o.autoFace = false; o.flip = !f; }
  else if (a === 'dup') { const n = JSON.parse(JSON.stringify(o)); n.id = uid(); n.name += ' 2'; n.keys.forEach(k => { k.x += 60; }); sc.objs.push(n); S.sel = n.id; }
  refreshAll(); markDirty();
}
function clipAction(a) {
  const sc = scene(), c = sc.clips.find(q => q.id === S.selClip); if (!c) return;
  if (a === 'close') { S.selClip = null; refreshSel(); return; }
  if (a === 'del') { commit(); sc.clips = sc.clips.filter(q => q !== c); S.selClip = null; refreshAll(); markDirty(); return; }
  if (a === 'play') { if (c.type === 'sfx') { previewSfx(c.sfx); return; } seekScene(c.start); play(); setTimeout(() => { if (S.playing && gTime() > sceneStart(S.si) + c.start + c.dur) stopPlay(); }, (c.dur + .2) * 1000); }
}



/* ---- Moving actions (own list, not mixed with the pose chips) + two-character actions ---- */
function actionSections(o, st) {
  const list = BACTS.filter(a => !a.pair), groups = {};
  list.forEach(a => (groups[a.grp || 'My actions'] = groups[a.grp || 'My actions'] || []).push(a));
  const chip = a => `<button class="chip ${st.pose === 'act_' + a.id ? 'on' : ''}" data-st="pose" data-v="act_${a.id}">${esc(a.name)}</button>`;
  let h = `<div class="sec"><h3>Moving actions</h3>` + Object.entries(groups).map(([g, arr]) => `<div class="hint" style="margin:6px 0 3px">${esc(g)}</div><div class="chips">${arr.map(chip).join('')}</div>`).join('') +
    `<div class="row" style="margin-top:8px"><button class="btn sm" data-am="1">Make your own action</button></div></div>`;
  const others = scene().objs.filter(x => x.kind === 'char' && x !== o);
  h += `<div class="sec"><h3>Do it together with another character</h3>` + (others.length
    ? `<div class="row"><select id="pairWith" aria-label="Partner">${others.map(x => `<option value="${x.id}">${esc(x.name)}</option>`).join('')}</select></div><div class="chips" style="margin-top:6px">${BPAIRS.map(p => `<button class="chip" data-pair="${p.id}">${esc(p.name)}</button>`).join('')}</div><p class="hint">${esc(o.name)} faces right, the partner is placed next to them.</p>`
    : `<p class="hint">Add a second character to the scene first.</p>`) + `</div>`;
  return h;
}
function applyPair(pid, o) {
  const pr = BPAIRS.find(p => p.id === pid), sel = document.getElementById('pairWith'); if (!pr || !sel) return;
  const b = scene().objs.find(x => x.id === sel.value); if (!b) return;
  commit();
  const ea = evalObj(o, S.t);
  setState(o, S.t, { pose: 'act_' + pr.a });
  setState(b, S.t, { pose: 'act_' + pr.b });
  o.autoFace = false; b.autoFace = false; o.flip = false; b.flip = !pr.same;
  const by = ea.y - (pr.bUp || 0);
  setKey(b, S.t, { x: ea.x + pr.gap, y: by });
  if (pr.travel) {   /* both walk / run together, then stop */
    const t2 = S.t + (pr.secs || 3);
    if (pr.bUp) { const tm = t2 - .4, f = (tm - S.t) / (t2 - S.t); setKey(b, tm, { x: ea.x + pr.gap + pr.travel * f, y: by }); }   /* put the carried one down at the end */
    setKey(o, t2, { x: ea.x + pr.travel, y: ea.y }); setKey(b, t2, { x: ea.x + pr.gap + pr.travel + (pr.bUp ? 80 : 0), y: ea.y });
    setState(o, t2, { pose: 'stand' }); setState(b, t2, { pose: 'stand' });
  }
  refreshSel(); markDirty();
}


/* camera shots: list in the scene panel, and adding one (from a dragged box, a click, or "zoom out here") */
function camShotsHTML(sc) {
  const ks = (sc.cam && sc.cam.k) || [];
  const rows = ks.map((k, i) => `<div style="border:1px solid var(--line,#d6ddd9);border-radius:8px;padding:6px 8px;margin-bottom:6px">
    <div class="row" style="justify-content:space-between"><button class="btn sm" data-camp="go" data-i="${i}" title="Jump to this shot">Shot ${i + 1}</button><button class="btn sm danger" data-camp="del" data-i="${i}">Delete</button></div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:6px">
    <label class="hint">At (s)<input type="number" data-ck="t" data-i="${i}" min="0" max="${sc.dur}" step="0.5" value="${k.t}"></label>
    <label class="hint">Zoom (x)<input type="number" data-ck="z" data-i="${i}" min="1" max="4" step="0.1" value="${k.z}"></label>
    <label class="hint">Move (s)<input type="number" data-ck="m" data-i="${i}" min="0" max="10" step="0.5" value="${k.m == null ? 1 : k.m}"></label></div></div>`).join('');
  const c = sc.cam, on = c && ((c.k && c.k.length) || (c.zA && c.zA !== 1) || (c.zB && c.zB !== 1)), shk = c && c.sh;
  const status = on || shk ? `<div class="row" style="justify-content:space-between;gap:6px;margin-bottom:8px;padding:6px 8px;border-radius:8px;background:#fff3cd;color:#5c4400"><span class="hint" style="color:inherit">Camera is ON in this scene: ${c.k && c.k.length ? c.k.length + ' zoom shot' + (c.k.length > 1 ? 's' : '') : on ? 'zoom ' + (c.zA || 1) + ' to ' + (c.zB || 1) : ''}${shk ? (on ? ', ' : '') + 'shake' : ''}. It zooms when you play.</span><button class="btn sm" data-camp="reset">Turn camera off</button></div>` : '';
  return status + `<div class="row" style="margin-bottom:6px"><button class="btn sm ${S.frameMode ? 'primary' : ''}" data-camp="frame">${S.frameMode ? 'Cancel framing' : 'Frame a portion'}</button><button class="btn sm" data-camp="addfull" title="Add a shot at the playhead that shows the whole picture">Zoom out here</button></div>
  ${ks.length ? rows + '<p class="hint" style="margin:0 0 8px">Each shot: time it is in place, zoom, and seconds the camera takes to move there.</p>' : '<p class="hint" style="margin:0 0 8px">Move the playhead, press "Frame a portion", then drag a box on the picture. The camera zooms there at that time. Add more shots for more zooms.</p>'}`;
}
function addCamShot(z, fx, fy) {
  const sc = scene(); commit(); sc.cam = sc.cam || {}; const ks = sc.cam.k = sc.cam.k || [], t = clamp(snapT(S.t), 0, sc.dur);
  const old = ks.findIndex(k => Math.abs(k.t - t) < .05), shot = { t, z, fx, fy, m: t === 0 ? 0 : 1 };
  if (old >= 0) ks[old] = shot; else ks.push(shot);
  ks.sort((a, b) => a.t - b.t);
  S.frameMode = false; S.frameRect = null; stage.style.cursor = 'default'; S.camPrev = true; S.sel = null;
  refreshSel(); markDirty();
  toast('Shot added at ' + t + 's. Preview camera is on (untick it in the scene panel to edit).');
}
