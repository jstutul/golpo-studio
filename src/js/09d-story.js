/* ===== Story writer: script / JSON -> scenes, plus AI prompt ===== */
const STORY_SFX_DUR = { boing: .7, pop: .14, whoosh: .9, ding: 1.1, clap: .5, bell: .9, thunder: 2.2, creak: 1.5, wail: 2.2, heartbeat: 2.2, owl: 1.5, howl: 2.2 };
const STORY_FX = ['vig', 'fog', 'light', 'rain', 'red', 'flick'];
const STORY_TRANS = ['none', 'fade', 'slideL', 'slideR', 'wipe', 'circle', 'zoom'];

function presetByName(n) {
  n = String(n || '').toLowerCase().trim();
  return CHAR_PRESETS.find(q => q.name.toLowerCase() === n) || CHAR_PRESETS.find(q => q.name.toLowerCase().startsWith(n)) || null;
}
function speakDur(text) { return clamp(.6 + String(text || '').length * .07, 1.4, 9); }

function compileStory(story, warn) {
  warn = warn || [];
  const out = [];
  (story.scenes || []).forEach((sd, si) => {
    const sc = newScene(sd.name || ('Scene ' + (si + 1)));
    const bgId = sd.bg && BGS.some(b => b.id === sd.bg) ? sd.bg : null;
    if (sd.bg && !bgId) warn.push(`Scene ${si + 1}: background "${sd.bg}" does not exist, used village.`);
    sc.bg = { type: 'preset', id: bgId || 'village', color: '#000', asset: null };
    sc.trans = STORY_TRANS.includes(sd.trans) ? sd.trans : (si ? 'fade' : 'none');
    sc.fadeIn = !!sd.fadeIn; sc.fadeOut = !!sd.fadeOut;
    const fxList = Array.isArray(sd.fx) ? sd.fx : String(sd.fx || '').split(/[,\s]+/).filter(Boolean);
    sc.fx = {}; fxList.forEach(f => { if (STORY_FX.includes(f)) sc.fx[f] = true; else warn.push(`Scene ${si + 1}: unknown effect "${f}".`); });
    if (!Object.keys(sc.fx).length) delete sc.fx;
    const ids = {}, byId = id => ids[String(id).toLowerCase()];
    let maxT = 0; const bump = t => { if (t > maxT) maxT = t; };
    let cursor = 0.4;

    /* props first so they sit behind characters */
    (sd.props || []).forEach(p => {
      if (!PROPS.some(q => q.id === p.key)) { warn.push(`Scene ${si + 1}: prop "${p.key}" does not exist, skipped.`); return; }
      const def = propById(p.key), at = +p.at || 0, s = +p.scale || 1;
      const pos = { sun: [1120, 190], cloud: [320, 160], moon: [1060, 250], bloodmoon: [640, 260], nightbat: [640, 260], cobweb: [200, 200] }[p.key] || [W / 2, GROUND];
      const x = p.x == null ? pos[0] : +p.x, y = p.y == null ? pos[1] : +p.y;
      const o = mkObj('prop', def.name, { key: p.key }, x, y); o.keys[0].s = s;
      if (at > 0) { o.keys[0].o = 0; o.keys.push(mkKey(at, x, y, s, 0, 1, 'linear')); bump(at); }
      sc.objs.push(o); if (p.id) ids[String(p.id).toLowerCase()] = o;
    });
    (sd.texts || []).forEach(tx => {
      const at = +tx.at || 0, x = tx.x == null ? W / 2 : +tx.x, y = tx.y == null ? 220 : +tx.y;
      const o = mkObj('text', 'Text', { text: { str: String(tx.str || ''), size: +tx.size || 80, color: tx.color || '#ffffff', bold: true, outline: true } }, x, y);
      if (at > 0) { o.keys[0].o = 0; o.keys.push(mkKey(at, x, y, 1, 0, 1, 'linear')); bump(at); }
      sc.objs.push(o); if (tx.id) ids[String(tx.id).toLowerCase()] = o;
    });
    (sd.chars || []).forEach(c => {
      const pr = presetByName(c.preset);
      if (!pr) { warn.push(`Scene ${si + 1}: character "${c.preset}" does not exist, skipped.`); return; }
      const x = c.x == null ? 640 : +c.x;
      const o = mkObj('char', pr.name, { char: { ...defaultChar(), ...pr.c } }, x, GROUND);
      if (c.enter === 'left' || c.enter === 'right') {
        const off = c.enter === 'left' ? -170 : W + 170, d = clamp(Math.abs(x - off) / 200, 1.2, 3.5);
        o.keys = [mkKey(0, off, GROUND, 1, 0, 1, 'linear'), mkKey(d, x, GROUND, 1, 0, 1, 'linear')]; bump(d); cursor = Math.max(cursor, d + .3);
      }
      if (c.flip) { o.flip = true; o.autoFace = false; }
      sc.objs.push(o); ids[String(c.id || pr.name).toLowerCase()] = o;
    });

    let last = cursor;
    const moveTo = (o, t, dur, patch, ease) => { setKey(o, t, {}); setKey(o, t + dur, patch, ease); bump(t + dur); };
    (sd.events || []).forEach(ev => {
      const t = ev.with ? last : cursor; last = t;
      const adv = d => { if (!ev.with) cursor = t + d; else cursor = Math.max(cursor, t + d); };
      if (ev.wait != null) { cursor += +ev.wait || 0; return; }
      if (ev.sfx) {
        if (!STORY_SFX_DUR[ev.sfx]) { warn.push(`Scene ${si + 1}: sound "${ev.sfx}" does not exist, skipped.`); return; }
        sc.clips.push({ id: uid(), type: 'sfx', sfx: ev.sfx, start: r2(t), dur: STORY_SFX_DUR[ev.sfx], vol: 1, text: '' }); bump(t + STORY_SFX_DUR[ev.sfx]); return;
      }
      const who = ev.say || ev.who, o = who != null ? byId(who) : null;
      if (!o) { warn.push(`Scene ${si + 1}: "${who}" is not in this scene, event skipped.`); return; }
      if (ev.say != null) {
        const vv = ev.__voice, d = vv ? vv.dur + .1 : (ev.dur ? +ev.dur : speakDur(ev.text));
        if (ev.__vcfg && !o.voice) o.voice = ev.__vcfg;
        if (ev.expr || ev.pose) setState(o, t, { ...(ev.expr ? { expr: ev.expr in EXPRS ? ev.expr : 'neutral' } : {}), ...(ev.pose ? { pose: ev.pose in POSES ? ev.pose : 'stand' } : {}) });
        sc.clips.push({ id: uid(), type: 'voice', objId: o.id, start: r2(t), dur: r2(d), asset: vv ? vv.asset : null, text: String(ev.text || ''), tts: false, vol: 1 });
        bump(t + d); adv(d + (vv ? .3 : .35)); return;
      }
      const cur = evalObj(o, t), name = ev.do;
      const tx = ev.to == null ? null : +ev.to, ty = ev.y == null ? null : +ev.y;
      switch (name) {
        case 'walk': { const x = tx == null ? cur.x + 300 : tx, d = clamp(Math.abs(x - cur.x) / 200, .4, 8); moveTo(o, t, d, { x }, 'linear'); adv(d); break; }
        case 'run': { const x = tx == null ? cur.x + 600 : tx, d = clamp(Math.abs(x - cur.x) / 420, .3, 6); moveTo(o, t, d, { x }, 'linear'); adv(d); break; }
        case 'move': { const x = tx == null ? cur.x : tx, y = ty == null ? cur.y : ty, d = clamp(Math.hypot(x - cur.x, y - cur.y) / 300, .5, 5); moveTo(o, t, d, { x, y }, 'inout'); adv(d); break; }
        case 'expr': setState(o, t, { expr: ev.value in EXPRS ? ev.value : 'neutral' }); break;
        case 'pose': setState(o, t, { pose: ev.value in POSES ? ev.value : 'stand' }); break;
        case 'enterL': case 'enterR': case 'exitL': case 'exitR': case 'jump': case 'bounce': case 'grow': case 'shake': case 'spin': case 'appear': case 'vanish': case 'shrink': {
          if (name === 'appear') setKey(o, Math.max(0, t - .01), { o: 0 }, 'linear');
          actionKeys(o, t, name);
          const end = Math.max(...o.keys.map(q => q.t)); bump(end); adv({ jump: .9, bounce: 1.5, grow: .8, shake: .7, spin: 1.1, appear: 1, vanish: 1, shrink: 2, exitL: 2, exitR: 2 }[name] || 1); break;
        }
        default: warn.push(`Scene ${si + 1}: action "${name}" is not known, skipped.`);
      }
    });

    let dur = sd.dur ? +sd.dur : Math.max(cursor + .8, maxT + .5);
    sc.clips.forEach(c => { dur = Math.max(dur, c.start + c.dur + .3); });
    sc.dur = clamp(Math.ceil(dur * 2) / 2, 3, 120);
    const z = sd.zoom, f = sd.focus, sh = sd.shake;
    if (z || f || sh) {
      sc.cam = {};
      if (z) { const a = Array.isArray(z) ? z : [1, +z]; sc.cam.zA = clamp(+a[0] || 1, 1, 3); sc.cam.zB = clamp(+a[1] || +a[0] || 1, 1, 3); }
      if (f) { sc.cam.fx = clamp(+f[0], 0, 1); sc.cam.fy = clamp(+f[1], 0, 1); }
      if (sh) { sc.cam.sh = clamp(+sh.amt || 8, 0, 40); sc.cam.shA = +sh.from || 0; sc.cam.shB = sh.to == null ? sc.dur : +sh.to; }
    }
    out.push(sc);
  });
  return { name: story.name || 'My story', scenes: out, warnings: warn };
}

/* ---- screenplay text -> story object ---- */
function tokenize(s) {
  const out = []; const re = /"([^"]*)"|(\S+)/g; let m;
  while ((m = re.exec(s))) out.push(m[1] != null ? m[1] : m[2]);
  return out;
}
function kv(tokens) { const o = {}, rest = []; tokens.forEach(t => { const i = t.indexOf('='); if (i > 0) o[t.slice(0, i).toLowerCase()] = t.slice(i + 1); else rest.push(t); }); return { o, rest }; }
function parseScript(text, warn) {
  warn = warn || []; const story = { name: '', scenes: [] }; let sc = null;
  const need = n => { if (!sc) { sc = { name: 'Scene 1', chars: [], props: [], texts: [], events: [] }; story.scenes.push(sc); } return sc; };
  String(text).split(/\r?\n/).forEach((raw, ln) => {
    const line = raw.replace(/^\s*\/\/.*$/, '').trim(); if (!line) return;
    const L = ln + 1;
    let m;
    if ((m = /^TITLE\s+(.+)$/i.exec(line))) { story.name = m[1].trim(); return; }
    if ((m = /^VOICE\s+(.+)$/i.exec(line))) {
      const t = tokenize(m[1]), first = t.shift() || '', i = first.indexOf('='); const { o } = kv(t);
      if (i < 1 || !VOICES[first.slice(i + 1)]) { warn.push(`Line ${L}: write VOICE id=man (or ${Object.keys(VOICES).join(', ')}), optionally pitch=40 rate=160.`); return; }
      (story.voices = story.voices || {})[first.slice(0, i).toLowerCase()] = { preset: first.slice(i + 1), pitch: o.pitch == null ? undefined : +o.pitch, rate: o.rate == null ? undefined : +o.rate }; return;
    }
    if ((m = /^SCENE\b\s*(.*)$/i.exec(line))) {
      const [nm, opts] = m[1].split('|'); const { o, rest } = kv(tokenize(opts || ''));
      sc = { name: (nm || '').trim() || 'Scene ' + (story.scenes.length + 1), chars: [], props: [], texts: [], events: [] };
      if (o.bg) sc.bg = o.bg; if (o.dur) sc.dur = +o.dur; if (o.trans) sc.trans = o.trans; if (o.fx) sc.fx = o.fx;
      if (o.zoom) { const z = o.zoom.split('-').map(Number); sc.zoom = z.length > 1 ? z : [1, z[0]]; }
      if (o.focus) sc.focus = o.focus.split(',').map(Number);
      if (o.shake) { const q = /^(\d+(?:\.\d+)?)(?:@(\d+(?:\.\d+)?)-(\d+(?:\.\d+)?))?$/.exec(o.shake); if (q) sc.shake = { amt: +q[1], from: +(q[2] || 0), to: q[3] == null ? null : +q[3] }; }
      rest.forEach(r => { if (/^fadein$/i.test(r)) sc.fadeIn = true; if (/^fadeout$/i.test(r)) sc.fadeOut = true; });
      story.scenes.push(sc); return;
    }
    if ((m = /^CHAR\s+(.+)$/i.exec(line))) {
      const t = tokenize(m[1]), first = t.shift() || '', i = first.indexOf('='); const { o, rest } = kv(t); const s = need();
      if (i < 1) { warn.push(`Line ${L}: write CHAR id=Preset, for example CHAR rahim=Rahim x=400 enter=left`); return; }
      s.chars.push({ id: first.slice(0, i), preset: first.slice(i + 1), x: o.x == null ? undefined : +o.x, enter: o.enter, flip: rest.includes('flip') }); return;
    }
    if ((m = /^PROP\s+(.+)$/i.exec(line))) {
      const t = tokenize(m[1]), first = t.shift() || '', i = first.indexOf('='); const { o } = kv(t); const s = need();
      const id = i > 0 ? first.slice(0, i) : '', key = i > 0 ? first.slice(i + 1) : first;
      s.props.push({ id, key, x: o.x == null ? undefined : +o.x, y: o.y == null ? undefined : +o.y, scale: o.scale == null ? undefined : +o.scale, at: o.at == null ? 0 : +o.at }); return;
    }
    if ((m = /^TEXT\s+(.+)$/i.exec(line))) {
      const t = tokenize(m[1]), str = t.shift() || ''; const { o } = kv(t); const s = need();
      s.texts.push({ str, size: o.size == null ? undefined : +o.size, x: o.x == null ? undefined : +o.x, y: o.y == null ? undefined : +o.y, color: o.color, at: o.at == null ? 0 : +o.at }); return;
    }
    if ((m = /^SFX\s+(\w+)/i.exec(line))) { need().events.push({ sfx: m[1].toLowerCase(), with: /\bwith\b/i.test(line) }); return; }
    if ((m = /^WAIT\s+([\d.]+)/i.exec(line))) { need().events.push({ wait: +m[1] }); return; }
    if ((m = /^@(\S+)\s+(\w+)\s*(.*)$/.exec(line))) {
      const a = m[3].trim().split(/\s+/).filter(Boolean), withF = a.includes('with'), nums = a.filter(x => x !== 'with');
      const verb = m[2], ev = { do: verb, who: m[1], with: withF };
      if (verb === 'expr' || verb === 'pose') ev.value = nums[0]; else { if (nums[0] != null && !isNaN(nums[0])) ev.to = +nums[0]; if (nums[1] != null && !isNaN(nums[1])) ev.y = +nums[1]; }
      need().events.push(ev); return;
    }
    if ((m = /^([\w\u0980-\u09FF]+)\s*(?:\[([^\]]*)\])?\s*[:：]\s*(.+)$/.exec(line))) {
      const [expr, pose] = (m[2] || '').split(',').map(x => x.trim()).filter(Boolean);
      need().events.push({ say: m[1], text: m[3].trim(), expr, pose }); return;
    }
    warn.push(`Line ${L}: could not understand "${line.slice(0, 40)}".`);
  });
  return story;
}

/* ---- pasted JSON (from Claude) ---- */
function parseStoryJson(txt) {
  let s = String(txt).trim().replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const a = s.indexOf('{'), b = s.lastIndexOf('}'); if (a < 0 || b < a) throw new Error('No JSON found.');
  return JSON.parse(s.slice(a, b + 1));
}

/* ---- instruction prompt for an AI ---- */
function storyCatalog() {
  return {
    backgrounds: BGS.map(b => b.id), characters: CHAR_PRESETS.map(c => c.name), props: PROPS.map(p => p.id),
    sounds: Object.keys(STORY_SFX_DUR), expressions: Object.keys(EXPRS).concat('scared'), poses: Object.keys(POSES), transitions: STORY_TRANS, effects: STORY_FX
  };
}
function storyPrompt(idea, scenes, ghostHeavy) {
  const cat = storyCatalog();
  return `You write short 2D cartoon stories for a tool called Golpo Studio. Dialogue is in Bangla (Bengali script) unless the idea says otherwise.
Story idea: ${idea || '(write one yourself)'}
Number of scenes: about ${scenes}. Each scene should be 6 to 14 seconds. Keep dialogue lines short (under 70 characters).

Reply with ONE JSON object only, no explanation, no code fence. Shape:
{"name":"story title","scenes":[{
  "name":"scene name","bg":"<background id>","trans":"fade","fx":["fog","vig"],"fadeIn":false,"fadeOut":false,
  "zoom":[1,1.3],"focus":[0.5,0.5],"shake":{"amt":10,"from":2,"to":3.5},
  "chars":[{"id":"rahim","preset":"<character name>","x":400,"enter":"left"}],
  "props":[{"id":"m","key":"<prop id>","x":1000,"y":200,"scale":1,"at":0}],
  "texts":[{"str":"title text","size":90,"x":640,"y":240,"color":"#ffffff","at":0}],
  "events":[
    {"say":"rahim","text":"dialogue in Bangla","expr":"scared","pose":"point"},
    {"do":"walk","who":"rahim","to":700},
    {"do":"expr","who":"rahim","value":"sad"},
    {"sfx":"thunder"},
    {"wait":1}
  ]}]}
Events run one after another. Add "with":true to an event to start it at the same time as the previous one.
"do" values: walk (to x), run (to x), move (to x, y), jump, bounce, grow, shake, spin, appear, vanish, shrink, exitL, exitR, expr (value), pose (value).
Stage is 1280 wide and 720 tall. Ground is y=640. Characters stand on the ground at x between 150 and 1130. x is where a character stands; "enter":"left" or "right" makes them walk in from off-screen.
Props sit at y=640 by default; sky things (sun, moon, cloud, nightbat) go near y=150 to 300.
Use ONLY these values:
backgrounds: ${cat.backgrounds.join(', ')}
characters: ${cat.characters.join(', ')}
props: ${cat.props.join(', ')}
sounds: ${cat.sounds.join(', ')}
expressions: ${cat.expressions.join(', ')}
poses: ${cat.poses.join(', ')}
transitions: ${cat.transitions.join(', ')}
effects: ${cat.effects.join(', ')} (fog, vig = dark edges, rain, light = lightning, red = red tint, flick = flicker)
Rules: every "who"/"say" must be a char or prop id defined in the same scene. Put the first scene's title as a "texts" entry. Use camera zoom slowly (1 to 1.3) for tense moments and "shake" for scares. Use sounds to support the story.${ghostHeavy ? ' This is a horror story: use dark backgrounds, fog, thunder, creak, wail, heartbeat sounds, and ghost props (ghost, jinn, petni, mamdo, shakchunni, kobondho, skeleton).' : ''}`;
}

/* ---- apply to project ---- */
function applyStory(story, mode) {
  const warn = story.__warn || []; const res = compileStory(story, warn);
  if (!res.scenes.length) { toast('No scenes were produced. Check the text.', 4500); return false; }
  if (S.playing) stopPlay(); commit();
  if (mode === 'replace') { S.p.scenes = res.scenes; if (res.name) { S.p.name = res.name; $('#pname').value = res.name; } S.si = 0; }
  else { S.p.scenes.push(...res.scenes); S.si = S.p.scenes.length - res.scenes.length; }
  S.t = 0; S.sel = null; S.selKey = null; S.selClip = null; refreshAll(); markDirty();
  toast(`${res.scenes.length} scenes added.` + (res.warnings.length ? ` ${res.warnings.length} notes: ${res.warnings[0]}` : ' Press Play.'), 6000);
  return true;
}

const STORY_EXAMPLE = `TITLE ভূতের রাত
// Lines starting with // are ignored. Use SCENE, CHAR, PROP, TEXT, SFX, WAIT, @actions and dialogue.
SCENE Graveyard | bg=graveyard trans=fade fx=fog,vig zoom=1-1.25 fadein
PROP m=moon x=1050 y=220
PROP g=tombstone x=900
CHAR rahim=Rahim x=420 enter=left
TEXT "ভূতের রাত" size=96 y=200 color=#ffd23f at=0
SFX owl
rahim [scared,stand]: এত রাতে শ্মশানের কাছে আসা ঠিক হয়নি...
SFX creak
@rahim walk 560
rahim [surprised,point]: ওটা কী নড়ছে?

SCENE The ghost | bg=darkforest trans=fade fx=fog,vig,flick shake=10@1-3
CHAR rahim=Rahim x=300
PROP bhoot=mamdo x=900 at=1
SFX thunder
bhoot [angry,wave]: আমার জায়গায় কে এসেছে?
@rahim run 100
SFX wail
rahim [scared,stand]: বাঁচাও!`;

const STORY_TPL = {
  title: ['Title card (day)', 'SCENE Title | bg=village dur=5 fadein\nPROP s=sun\nPROP c=cloud\nTEXT "%T" size=110 y=300 color=#ffd23f at=0.3'],
  titleN: ['Title card (night)', 'SCENE Title | bg=night dur=5 fadein fx=vig\nPROP m=moon\nTEXT "%T" size=110 y=300 color=#ffd23f at=0.3\nSFX owl'],
  end: ['End card', 'SCENE The End | bg=sunset dur=5 trans=fade fadeout\nTEXT "%E" size=110 y=300 color=#ffffff at=0.3'],
  talk: ['Two people talking', 'SCENE Talk | bg=village trans=fade\nCHAR a=Rahim x=400 enter=left\nCHAR b=Mina x=880 enter=right\na [happy]: হ্যালো!\nb [happy,wave]: কেমন আছো?\na [laugh]: ভালো আছি!'],
  chase: ['Chase', 'SCENE Chase | bg=street dur=8 trans=slideL shake=6@0-6\nCHAR a=Rahim x=300\nPROP g=ghost x=60\nSFX wail\n@a run 1400\n@g run 1300 with'],
  ghost: ['Ghost appears', 'SCENE Ghost appears | bg=graveyard trans=fade fx=fog,vig,flick zoom=1-1.3\nCHAR a=Rahim x=350\nPROP g=ghost x=900 at=2.5\nSFX creak\nWAIT 1.5\nSFX wail\na [scared,cover]: ওটা কী?!'],
  scare: ['Jump scare', 'SCENE Jump scare | bg=hauntedhill trans=fade fx=vig,red shake=16@3-4.5\nCHAR a=Rahim x=400\nPROP j=jinn x=900 scale=1.3 at=3.2\na [neutral]: কেউ আছে এখানে?\nWAIT 1\nSFX howl\nSFX thunder with\na [scared,handsup]: আআআ!'],
  sleep: ['Sleeping at night', 'SCENE Sleeping | bg=bedroom trans=fade fx=vig\nCHAR a=Rahim x=640\n@a pose lie\n@a expr sleep\nSFX owl'],
};
/* ---- dialog ---- */
let STORY_TAB = 'script', STORY_ABORT = null;
function storyDialog() {
  if (S.playing) stopPlay();
  const d = $('#dlg');
  d.innerHTML = `<div class="dlg" style="width:100%"><header><h2>Story writer</h2><button class="btn sm" data-x="close">Close</button></header>
  <div class="dlgbody">
    <div class="tabs" style="padding:0 0 8px"><button data-stab="paste">Paste story</button><button data-stab="script">Write script</button><button data-stab="ai">AI prompt</button><button data-stab="tpl">Templates</button></div>
    <div id="stPaste">
      <p class="hint" style="margin-top:0">Paste a story written in any other AI tool. Write dialogue as <code>Name: words</code>. Other lines become captions. Start a new scene with <code>Scene 2: place</code> or <code>---</code>.</p>
      <label for="psText" class="hint">Story text</label>
      <textarea id="psText" rows="12" spellcheck="false" placeholder="Title: ভূতের রাত&#10;&#10;Scene 1: শ্মশান&#10;রাত নেমেছে। রহিম একা হেঁটে যাচ্ছে।&#10;রহিম: এত রাতে এখানে আসা ঠিক হয়নি!&#10;ভূত: আমার জায়গায় কে এসেছে?"></textarea>
      <div class="row" style="margin:6px 0"><button class="btn sm" id="psRead">Read story</button></div>
      <div id="psCast"></div>
    </div>
    <div id="stScript" hidden>
      <p class="hint" style="margin-top:0">Write like a screenplay. One line per thing. Characters and props get a short id so you can use them below. <button class="btn sm" id="stEx">Load example</button></p>
      <label for="stText" class="hint">Script</label>
      <textarea id="stText" rows="14" spellcheck="false" placeholder="SCENE Village | bg=village dur=10&#10;CHAR rahim=Rahim x=400 enter=left&#10;rahim [happy]: Hello!"></textarea>
      <details style="margin-top:8px"><summary>Cheat sheet</summary><div class="hint" style="line-height:1.6">
        <code>TITLE name</code> project name<br>
        <code>SCENE name | bg=graveyard dur=10 trans=fade fx=fog,vig zoom=1-1.3 focus=0.5,0.5 shake=10@2-3.5 fadein fadeout</code><br>
        <code>CHAR id=Preset x=400 enter=left</code> (enter=left or right, add <code>flip</code> to face left)<br>
        <code>PROP id=key x=1000 y=200 scale=1 at=0</code> &nbsp; <code>TEXT "words" size=80 x=640 y=200 color=#fff at=0</code><br>
        <code>id [expression,pose]: dialogue</code> &nbsp; <code>@id walk 700</code> / run / move x y / jump / bounce / grow / shake / spin / appear / vanish / expr scared / pose point (add <code>with</code> to run at the same time)<br>
        <code>SFX thunder</code> &nbsp; <code>WAIT 1.5</code><br>
        <code>VOICE id=man</code> sets a character's computer voice (${Object.keys(VOICES).join(', ')}); add <code>pitch=40 rate=160</code> to tune it. Without it, the voice is chosen from the character's look.<br>
        <b>Backgrounds:</b> ${BGS.map(b => b.id).join(', ')}<br>
        (Ghosts, animals and objects are props: they can speak and move too.)<br><b>Characters:</b> ${CHAR_PRESETS.map(c => c.name).join(', ')}<br>
        <b>Props:</b> ${PROPS.map(p => p.id).join(', ')}<br>
        <b>Sounds:</b> ${Object.keys(STORY_SFX_DUR).join(', ')}</div></details>
    </div>
    <div id="stAi" hidden>
      <p class="hint" style="margin-top:0">Describe the story. Claude writes it as scenes you can edit afterwards.</p>
      <label for="stIdea" class="hint">Story idea</label>
      <textarea id="stIdea" rows="4" placeholder="Example: তিন বন্ধু রাতে পুরনো বাড়িতে ঢুকে মামদো ভূতের মুখোমুখি হয়, শেষে তান্ত্রিক এসে তাড়ায়।"></textarea>
      <div class="row" style="margin:8px 0;flex-wrap:wrap">
        <label class="hint" for="stScenes">Scenes</label><select id="stScenes" style="width:auto"><option>4</option><option selected>6</option><option>8</option><option>10</option></select>
        <label class="hint row" style="gap:5px"><input type="checkbox" id="stHorror"> Horror style</label>
        <button class="btn primary sm" id="stGen">Write with Claude</button><button class="btn sm danger" id="stStop" hidden>Stop</button>
      </div>
      <div class="row" id="stKeyRow" hidden style="margin-bottom:6px"><label class="hint" for="stKey">API key</label><input type="password" id="stKey" placeholder="sk-ant-..." autocomplete="off"></div>
      <p class="hint" id="stGenNote">Uses your Claude account when this page is open on claude.ai. It may ask your permission the first time.</p>
      <p class="hint" style="margin-bottom:4px">No button above? Copy the instructions, paste them into a Claude chat, then paste Claude's reply below.</p>
      <div class="row" style="margin-bottom:8px"><button class="btn sm" id="stCopy">Copy instructions for Claude chat</button></div>
      <label for="stJson" class="hint">Claude's reply (JSON)</label>
      <textarea id="stJson" rows="10" spellcheck="false" placeholder='{"name":"...","scenes":[...]}'></textarea>
    </div>
    <div id="stTpl" hidden>
      <p class="hint" style="margin-top:0">One click adds a ready scene at the end of your video. Change the people, words and background afterwards.</p>
      <div class="field"><label for="tpT">Title words</label><input type="text" id="tpT" value="আমার গল্প"></div>
      <div class="field"><label for="tpE">End card words</label><input type="text" id="tpE" value="ধন্যবাদ"></div>
      <div class="chips" id="tplChips">${Object.entries(STORY_TPL).map(([k, v]) => `<button class="chip" data-tpl="${k}">${v[0]}</button>`).join('')}</div>
    </div>
    <label class="hint row" style="gap:6px;margin-top:8px"><input type="checkbox" id="stVoice" checked> Make a computer voice for every line (a different voice for each character, works offline)</label>
    <p class="hint" id="stMsg" role="status" style="color:var(--bad,#c0392b)"></p>
  </div>
  <footer><button class="btn" data-x="close">Cancel</button><button class="btn" id="stAdd">Add as new scenes</button><button class="btn primary" id="stReplace">Replace project</button></footer></div>`;
  d.showModal(); STORY_TAB = 'paste';
  const msg = t => { $('#stMsg').textContent = t || ''; };
  const showTab = name => {
    STORY_TAB = name; d.querySelectorAll('[data-stab]').forEach(x => x.classList.toggle('on', x.dataset.stab === name));
    $('#stPaste').hidden = name !== 'paste'; $('#stScript').hidden = name !== 'script'; $('#stAi').hidden = name !== 'ai'; $('#stTpl').hidden = name !== 'tpl'; msg('');
  };
  d.querySelectorAll('[data-stab]').forEach(b => b.onclick = () => showTab(b.dataset.stab));
  const paste = pasteInit(d, $, msg); showTab('paste');
  $('#stEx').onclick = () => { $('#stText').value = STORY_EXAMPLE; };
  $('#stCopy').onclick = async () => {
    const txt = storyPrompt($('#stIdea').value.trim(), $('#stScenes').value, $('#stHorror').checked);
    try { await navigator.clipboard.writeText(txt); msg(''); toast('Instructions copied. Paste them into a Claude chat.', 4000); } catch (e) { $('#stJson').value = txt; $('#stJson').select(); msg('Copy was blocked. The instructions are in the box below, select all and copy them, then clear the box and paste Claude\'s reply.'); }
  };
  let sample = null;
  const keyGet = () => { try { return (window.GOLPO_ENV && window.GOLPO_ENV.ANTHROPIC_API_KEY) || localStorage.getItem('golpo_api_key') || ''; } catch (e) { return ''; } };
  const keySet = v => { try { localStorage.setItem('golpo_api_key', v); } catch (e) { /* ignore */ } };
  /* fallback for a page opened on your own computer: call the Anthropic API directly with your own key */
  const apiSample = { json: async (prompt, o) => {
    const key = ($('#stKey').value || '').trim() || keyGet(); if (!key) throw new Error('Paste your API key first, or put it in env.js.');
    if (!(window.GOLPO_ENV && window.GOLPO_ENV.ANTHROPIC_API_KEY === key)) keySet(key);
    const r = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', signal: o && o.signal,
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' },
      body: JSON.stringify({ model: 'claude-sonnet-5-5', max_tokens: 16000, messages: [{ role: 'user', content: prompt }] }) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
    const text = (j.content || []).map(b => b.text || '').join(''); $('#stJson').value = text; return parseStoryJson(text);
  } };
  (async () => { try { sample = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { sample = null; }
    if (!sample) { sample = apiSample; $('#stKeyRow').hidden = false; $('#stKey').value = (window.GOLPO_ENV && window.GOLPO_ENV.ANTHROPIC_API_KEY) ? '' : keyGet(); if (window.GOLPO_ENV && window.GOLPO_ENV.ANTHROPIC_API_KEY) $('#stKey').placeholder = 'Using the key from env.js'; $('#stGenNote').textContent = 'Running on your own computer: paste your Anthropic API key (from console.anthropic.com, it is separate from a claude.ai chat plan) and press the button. The key stays in this browser only. No key? Use the copy button below.'; } })();
  $('#stGen').onclick = async () => {
    if (!sample) return; const idea = $('#stIdea').value.trim(); if (!idea) { msg('Write a story idea first.'); return; }
    msg(''); const ac = new AbortController(); STORY_ABORT = ac; $('#stGen').disabled = true; $('#stStop').hidden = false; $('#stJson').value = '';
    try {
      const v = await sample.json(storyPrompt(idea, $('#stScenes').value, $('#stHorror').checked), { signal: ac.signal, modelTier: 'complex', onText: ({ text }) => { $('#stJson').value = text; } });
      $('#stJson').value = JSON.stringify(v, null, 1); msg('');
      toast('Story written. Press "Add as new scenes" or "Replace project".', 5000);
    } catch (e) { if (!ac.signal.aborted) msg('Claude could not write the story: ' + ((e && e.message) || 'unknown error') + (e && e.code === 'not_granted' ? ' Use the copy button instead.' : '')); }
    finally { STORY_ABORT = null; $('#stGen').disabled = false; $('#stStop').hidden = true; }
  };
  $('#stStop').onclick = () => { if (STORY_ABORT) STORY_ABORT.abort(); };
  d.querySelectorAll('[data-tpl]').forEach(b => b.onclick = () => {
    const w = []; const st = parseScript(STORY_TPL[b.dataset.tpl][1].replace(/%T/g, $('#tpT').value.replace(/"/g, '')).replace(/%E/g, $('#tpE').value.replace(/"/g, '')), w); st.__warn = w;
    if (applyStory(st, 'add')) closeDlg();
  });
  const go = async mode => {
    if (STORY_TAB === 'tpl') { msg('Pick a template above.'); return; }
    const warn = []; let story;
    try {
      if (STORY_TAB === 'paste') { if (!$('#psText').value.trim()) { msg('Paste your story first.'); return; } story = paste.build(); if (!story) { msg('Could not find any scenes in this text.'); return; } }
      else if (STORY_TAB === 'script') { const tx = $('#stText').value.trim(); if (!tx) { msg('Write or load a script first.'); return; } story = parseScript(tx, warn); }
      else { const tx = $('#stJson').value.trim(); if (!tx) { msg('Paste Claude\'s reply first, or press Write with Claude.'); return; } story = parseStoryJson(tx); }
    } catch (e) { msg('Could not read this: ' + e.message + ' Ask Claude to send the JSON again.'); return; }
    story.__warn = warn;
    if ($('#stVoice').checked) {
      $('#stAdd').disabled = $('#stReplace').disabled = true;
      try { await voiceStory(story, (n, t) => msg('Making voices... ' + n + ' of ' + t)); msg(''); }
      catch (e) { msg(''); toast(ttsErr(e) + ' The story was added without voices.', 8000); story.scenes.forEach(sd => (sd.events || []).forEach(ev => { delete ev.__voice; delete ev.__vcfg; })); }
      $('#stAdd').disabled = $('#stReplace').disabled = false;
    }
    if (applyStory(story, mode)) { if (STORY_ABORT) STORY_ABORT.abort(); closeDlg(); }
  };
  $('#stAdd').onclick = () => go('add'); $('#stReplace').onclick = () => go('replace');
}
$('#btnStory').addEventListener('click', storyDialog);
