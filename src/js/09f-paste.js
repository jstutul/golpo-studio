/* ===== Paste story: plain text from any AI tool -> scenes, with a cast panel =====
   1. plainParse(text)      reads names, dialogue, narration and scene breaks
   2. plainDefaults(plan)   picks a character for every speaker (you can change it)
   3. plainBuild(plan,...)  turns the plan into the same story object the script writer uses
   Change a character in the cast list and the whole story uses it everywhere.            */
const PL_NARR = /^(narrator|narration|বর্ণনাকারী|বর্ণনা|কথক)$/i;
const PL_BG = [
  ['graveyard', /শ্মশান|কবর|graveyard|cemetery/i], ['tantrikhut', /তান্ত্রিকের (কুঁড়ে|ঘর|আস্তানা)|tantrik.?hut/i],
  ['hauntedhill', /ভূতুড়ে|পাহাড়|haunted/i], ['darkforest', /জঙ্গল|জংগল|গভীর বন|forest|jungle/i],
  ['classroom', /ক্লাস|classroom|স্কুল|school/i], ['hospital', /হাসপাতাল|hospital/i], ['river', /নদী|ঘাট|river/i],
  ['beach', /সমুদ্র|সাগর|beach|sea\b/i], ['bazar', /বাজার|দোকান|bazar|market|shop/i], ['kitchen', /রান্নাঘর|kitchen/i],
  ['bedroom', /শোবার ঘর|বিছানা|bedroom/i], ['playground', /খেলার মাঠ|playground/i], ['rain', /বৃষ্টি|rain/i],
  ['paddy', /ধানক্ষেত|ধান|মাঠ|field|paddy/i], ['street', /রাস্তা|সড়ক|street|road/i], ['sunset', /সন্ধ্যা|গোধূলি|sunset/i],
  ['room', /ঘরে|ঘর|রুম|বাড়ি|room|house/i], ['night', /রাত|অন্ধকার|night|dark/i], ['village', /গ্রাম|village/i]
];
const PL_SFX = [['thunder', /বজ্র|বিদ্যুৎ|thunder/i], ['owl', /পেঁচা|owl/i], ['creak', /দরজা|creak|door/i], ['howl', /শিয়াল|কুকুর.*ডাক|howl/i], ['wail', /চিৎকার|আর্তনাদ|wail|scream/i], ['bell', /ঘণ্টা|bell/i], ['clap', /হাততালি|clap/i]];
const PL_HORROR_BG = ['graveyard', 'hauntedhill', 'darkforest', 'tantrikhut'];
const PL_BY_WORD = [
  [/তান্ত্রিক|tantrik/i, 'c', 'Tantrik'], [/পরী|fairy/i, 'c', 'Rina'], [/কাঠুরে|কাঠুরিয়া/, 'c', 'Krishok (farmer)'], [/ভূত|প্রেত|bhoot|ghost/i, 'p', 'ghost'], [/জিন|jinn/i, 'p', 'jinn'], [/মামদো|mamdo/i, 'p', 'mamdo'],
  [/বাঘ|tiger/i, 'p', 'tiger'], [/সিংহ|lion/i, 'p', 'lion'], [/হাতি|elephant/i, 'p', 'elephant'], [/বানর|বান্দর|monkey/i, 'p', 'monkey'],
  [/তোতা|parrot/i, 'p', 'parrot'], [/সাপ|snake/i, 'p', 'snake'], [/ভালুক|bear/i, 'p', 'bear'], [/কুমির|crocodile/i, 'p', 'crocodile'],
  [/মা$|আম্মু|ammu|^maa?$/i, 'c', 'Ammu'], [/বাবা|আব্বু|abbu|baba/i, 'c', 'Abbu'], [/দাদি|নানি|dadi|nani/i, 'c', 'Dadi'], [/দাদু|নানা|dadu/i, 'c', 'Dadu'],
  [/স্যার|শিক্ষক|master/i, 'c', 'Master moshai'], [/ম্যাডাম|শিক্ষিকা|madam/i, 'c', 'Shikkhika'], [/ডাক্তার|doctor|daktar/i, 'c', 'Daktar shaheb'],
  [/পুলিশ|police/i, 'c', 'Police'], [/দোকানদার|dokandar/i, 'c', 'Dokandar'], [/রিকশা|rickshaw/i, 'c', 'Rickshawala'],
  [/কৃষক|চাষি|krishok/i, 'c', 'Krishok (farmer)'], [/ইমাম|imam/i, 'c', 'Imam shaheb'], [/বউ|বৌ|bou/i, 'c', 'Bou (red saree)'], [/খুকি|খুকু|khuku/i, 'c', 'Khuku (baby girl)'], [/জেলে|jele/i, 'c', 'Jele (fisherman)']
];
const PL_BN_NAMES = { 'রহিম': 'Rahim', 'মিনা': 'Mina', 'করিম': 'Karim Chacha', 'রিনা': 'Rina', 'শাকিল': 'Shakil', 'তানভীর': 'Tanvir (student)', 'নুসরাত': 'Nusrat (student)', 'খোকা': 'Khoka', 'অপু': 'Apu' };
const PL_DEFAULT_CAST = ['Rahim', 'Mina', 'Karim Chacha', 'Rina', 'Shakil', 'Dadi', 'Tanvir (student)', 'Nusrat (student)', 'Ammu', 'Abbu'];

function pEsc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

function plainGuessBg(text) { for (const [id, re] of PL_BG) if (BGS.some(b => b.id === id) && re.test(text)) return id; return null; }
function plainGuessExpr(t) {
  if (/বাঁচাও|ভয়|ভূত!|help|scared|afraid|আ+!/i.test(t)) return 'scared';
  if (/হা ?হা|haha|হিহি|😂|🤣/i.test(t)) return 'laugh';
  if (/রাগ|angry|কত বড় সাহস|বের হ|চুপ কর/i.test(t)) return 'angry';
  if (/কাঁদ|কান্না|দুঃখ|sad|cry|হায়/i.test(t)) return 'sad';
  if (/\?!|!\?|কী\?!|সত্যি\?|কিভাবে\?/.test(t)) return 'surprised';
  if (/ধন্যবাদ|বাহ|দারুণ|great|wow|thanks|খুশি|!$/i.test(t)) return 'happy';
  return 'neutral';
}


/* ---- story written as prose: He said, "..." ---- */
const PL_SPEECH = 'বলল|বললেন|বলে উঠল|বলে উঠলেন|জিজ্ঞেস করল|জিজ্ঞেস করলেন|জিজ্ঞাসা করল|উত্তর দিল|চিৎকার করে উঠল|চেঁচিয়ে উঠল|জানতে চাইল|বলতে লাগল|said|asked|replied|shouted';
const PL_SP_RE = new RegExp('(?:' + PL_SPEECH + ')'), PL_SP_END = new RegExp('(?:' + PL_SPEECH + ')\\s*[,，:：]?\\s*$');
const PL_STOP = new Set(['এবার', 'তখন', 'হঠাৎ', 'একদিন', 'তারপর', 'এরপর', 'পরে', 'পর', 'আবার', 'কিন্তু', 'তবে', 'সেদিন', 'তাহলে', 'আর', 'এক', 'কিছুক্ষণ', 'প্রতিদিন', 'অবশেষে', 'তাই', 'যখন', 'এখন', 'তারপরে', 'এমন', 'then', 'suddenly', 'again']);
const PL_PRON = new Set(['সে', 'তিনি', 'ও', 'উনি', 'he', 'she', 'He', 'She']);
function plSubject(seg) {
  const w = String(seg).replace(/["“”‘’,，।!?]/g, ' ').trim().split(/\s+/).filter(Boolean);
  for (const x of w) { if (PL_PRON.has(x)) return { pron: true }; if (!PL_STOP.has(x)) return { name: x }; }
  return null;
}
function plCollectNames(text) {
  const cnt = {};
  String(text).replace(/["“][^"”]*["”]/g, ' " ').split(/[।\n]/).forEach(sen => {
    const m = PL_SP_RE.exec(sen); if (!m) return;
    let sub = plSubject(sen.slice(0, m.index));
    if (!sub) { const after = sen.slice(m.index + m[0].length).trim().split(/\s+/)[0]; if (after && !PL_STOP.has(after) && !PL_PRON.has(after)) sub = { name: after.replace(/[,.]/g, '') }; }
    if (sub && sub.name && sub.name.length > 1) cnt[sub.name] = (cnt[sub.name] || 0) + 1;
  });
  return Object.keys(cnt);
}
function plCtxExpr(s) {
  if (/অবাক|surpris/i.test(s)) return 'surprised'; if (/কাঁদ|দুঃখ|কান্না|sad/i.test(s)) return 'sad'; if (/ভয়|কাঁপ|scared/i.test(s)) return 'scared';
  if (/রাগ|angry/i.test(s)) return 'angry'; if (/আনন্দ|খুশি|হেসে|মুচকি|happy|smil/i.test(s)) return 'happy'; return null;
}

function plainParse(text) {
  const plan = { title: '', scenes: [], speakers: [] }; let cur = null; const sp = {};
  const open = (name, head) => { cur = { name: name || ('Scene ' + (plan.scenes.length + 1)), head: head || '', items: [], bg: null }; plan.scenes.push(cur); return cur; };
  const lines = String(text || '').split(/\r?\n/);
  const known = plCollectNames(text), matchKnown = w => known.find(k => String(w).startsWith(k)) || null;
  let pending = null, pendingCtx = '', lastSubject = null, lastSp = [];
  const BAD = /[।!?,，"“”:：]/;
  const prose = (line, sc) => {
    const qs = [...line.matchAll(/["“]([^"”]+)["”]/g)];
    if (!qs.length) {
      const mv = PL_SP_END.exec(line);
      if (mv) { const sub = plSubject(line.slice(0, mv.index)); const who = !sub ? null : (sub.pron ? lastSubject : (matchKnown(sub.name) || sub.name)); if (who) { pending = who; pendingCtx = line; lastSubject = who; return true; } }
      const sub = plSubject(line); if (sub && sub.name) { const k = matchKnown(sub.name); if (k) lastSubject = k; }
      pending = null; return false;
    }
    let pos = 0;
    qs.forEach((q, qi) => {
      const pre = line.slice(pos, q.index), end = q.index + q[0].length, post = line.slice(end, qi + 1 < qs.length ? qs[qi + 1].index : undefined); pos = end;
      let who = null, ctx = pre;
      const mv = PL_SP_RE.exec(pre);
      if (mv) { const sub = plSubject(pre.slice(0, mv.index)); if (sub) who = sub.pron ? lastSubject : (matchKnown(sub.name) || sub.name); }
      if (!who) { const pm = new RegExp('^\\s*[,，]?\\s*(?:' + PL_SPEECH + ')\\s+(\\S+)').exec(post); if (pm) { const w = pm[1].replace(/[।,.]/g, ''); if (!PL_STOP.has(w) && !PL_PRON.has(w)) who = matchKnown(w) || w; ctx += ' ' + post; } }
      if (!who && pending) { who = pending; ctx = pendingCtx + ' ' + pre; }
      if (!who) who = lastSp.find(x => x !== lastSubject) || lastSp[0] || lastSubject || known[0] || null;
      const t = q[1].trim();
      if (!who) { sc.items.push({ t: 'narr', text: t }); return; }
      sp[who] = (sp[who] || 0) + 1; lastSp = [who].concat(lastSp.filter(x => x !== who)).slice(0, 3); lastSubject = who; pending = null;
      sc.items.push({ t: 'say', who, text: t, expr: plCtxExpr(ctx) || plainGuessExpr(t) });
    });
    const tail = PL_SP_END.exec(line); if (tail && !/["”]\s*$/.test(line)) { pending = lastSubject; pendingCtx = line; }
    return true;
  };
  lines.forEach((raw0, idx, arr) => {
    const prevBlank = idx === 0 || !arr[idx - 1].trim(), nextBlank = idx === arr.length - 1 || !arr[idx + 1].trim();
    let line = raw0.replace(/[*_`]+/g, '').replace(/^\s*(?:[-•>]\s+|\d+[.)]\s+)/, '').trim(); if (!line) return;
    let m;
    if ((m = /^(?:title|শিরোনাম|গল্পের নাম)\s*[:：]\s*(.+)$/i.exec(line))) { plan.title = m[1].trim(); return; }
    if (/^[-=~#]{3,}$/.test(line)) { cur = null; return; }
    if (!plan.title && !plan.scenes.length && line.length < 60 && !BAD.test(line) && nextBlank && !/^(?:scene|সিন|দৃশ্য)/i.test(line)) { plan.title = line; return; }
    if ((m = /^#{1,4}\s*(.+)$/.exec(raw0.trim()))) { if (!plan.title && !plan.scenes.length) { plan.title = m[1].replace(/[*_]/g, '').trim(); return; } open(m[1].replace(/[*_]/g, '').trim(), m[1]); return; }
    if ((m = /^(?:scene|সিন|দৃশ্য|অংশ|পর্ব|chapter|part)\s*[\d০-৯]*\s*[:：\-–.]?\s*(.*)$/i.exec(line)) && line.length < 90 && !/[:：].+[:：]/.test(line)) { open(m[1].trim(), m[1]); return; }
    if (plan.scenes.length && line.length <= 36 && !BAD.test(line) && prevBlank && nextBlank && !/^\d+$/.test(line)) { open(line, line); pending = null; return; }
    const d = /^([^:：\n"“”.,!?।]{1,28}?)\s*(?:[\(\[（]([^\)\]）]{1,30})[\)\]）])?\s*[:：]\s*(.+)$/.exec(line);
    if (d && !/^\d+$/.test(d[1].trim()) && d[1].trim().split(/\s+/).length <= 3) {
      const who = d[1].trim(); const sc = cur || open();
      let t = d[3].trim().replace(/^["“‘']+|["”’']+$/g, '').trim();
      if (PL_NARR.test(who)) { sc.items.push({ t: 'narr', text: t }); return; }
      let expr = null; if (d[2]) { const e = d[2].trim().toLowerCase(); expr = EXPRS[e] ? e : (/scared|ভয়/.test(e) ? 'scared' : /laugh|হাস/.test(e) ? 'laugh' : /angry|রাগ/.test(e) ? 'angry' : /sad|দুঃখ|কান্না/.test(e) ? 'sad' : /surpris|অবাক/.test(e) ? 'surprised' : /happy|খুশি/.test(e) ? 'happy' : null); }
      sp[who] = (sp[who] || 0) + 1; sc.items.push({ t: 'say', who, text: t, expr: expr || plainGuessExpr(t) }); return;
    }
    { const sc = cur || open(); if (/["“]/.test(line) || PL_SP_END.test(line) || lastSubject !== null || known.length) { if (prose(line, sc)) return; } sc.items.push({ t: 'narr', text: line }); }
  });
  /* no scene markers: cut a long run into scenes when the place changes or it gets long */
  if (plan.scenes.length === 1 && plan.scenes[0].items.length > 10) {
    const all = plan.scenes[0].items; plan.scenes = []; let c = null, bg = null;
    all.forEach(it => { const g = plainGuessBg(it.text); if (!c || c.items.length >= 10 || (g && bg && g !== bg && c.items.length >= 3)) { c = { name: 'Scene ' + (plan.scenes.length + 1), head: '', items: [], bg: null }; plan.scenes.push(c); bg = null; } if (g) bg = g; c.items.push(it); });
  }
  let prev = 'village';
  plan.scenes.forEach((sc, i) => { const all = sc.head + ' ' + sc.items.map(x => x.text).join(' '); sc.bg = plainGuessBg(sc.head) || plainGuessBg(sc.items.filter(x => x.t === 'narr').map(x => x.text).join(' ')) || plainGuessBg(all) || prev; prev = sc.bg; });
  plan.speakers = Object.keys(sp).sort((a, b) => sp[b] - sp[a]).map(n => ({ name: n, lines: sp[n] }));
  return plan;
}

function plainDefaults(plan, keep) {
  const cast = {}, used = new Set(); const hasP = k => PROPS.some(p => p.id === k);
  (keep ? Object.values(keep) : []).forEach(v => used.add(v.kind + ':' + v.key));
  plan.speakers.forEach(s => {
    if (keep && keep[s.name]) { cast[s.name] = keep[s.name]; return; }
    const pr = presetByName(PL_BN_NAMES[s.name] || s.name);
    if (pr && !used.has('c:' + pr.name)) { cast[s.name] = { kind: 'c', key: pr.name }; used.add('c:' + pr.name); return; }
    for (const [re, kind, key] of PL_BY_WORD) { if (re.test(s.name) && !used.has(kind + ':' + key) && (kind === 'p' ? hasP(key) : presetByName(key))) { cast[s.name] = { kind, key: kind === 'c' ? presetByName(key).name : key }; used.add(kind + ':' + key); return; } }
    const pool = PL_DEFAULT_CAST.map(n => presetByName(n)).filter(Boolean).concat(CHAR_PRESETS);
    const pick = pool.find(p => !used.has('c:' + p.name)) || pool[0]; cast[s.name] = { kind: 'c', key: pick.name }; used.add('c:' + pick.name);
  });
  return cast;
}

function plainBuild(plan, cast, bgs) {
  const idOf = {}; plan.speakers.forEach((s, i) => { idOf[s.name] = 's' + (i + 1); });
  const story = { name: plan.title || 'My story', scenes: [] };
  plan.scenes.forEach((sc, si) => {
    const who = []; sc.items.forEach(it => { if (it.t === 'say' && !who.includes(it.who)) who.push(it.who); });
    const allT = sc.head + ' ' + sc.items.map(x => x.text).join(' ');
    plan.speakers.map(x => x.name).filter(nm => !who.includes(nm) && allT.includes(nm)).forEach(nm => who.push(nm));
    const n = Math.min(who.length, 5), xs = n <= 1 ? [640] : Array.from({ length: n }, (_, i) => Math.round(260 + i * (760 / (n - 1))));
    const bg = (bgs && bgs[si]) || sc.bg; const horror = PL_HORROR_BG.includes(bg);
    const sd = { name: sc.name, bg, trans: si ? 'fade' : 'none', fadeIn: si === 0, fadeOut: si === plan.scenes.length - 1, fx: horror ? 'vig,fog' : '', chars: [], props: [], texts: [], events: [] };
    const narr = sc.items.filter(x => x.t === 'narr').map(x => x.text);
    who.slice(0, 5).forEach((w, i) => {
      const c = cast[w] || { kind: 'c', key: 'Rahim' }, x = xs[i], right = x > 640 || (n === 1 && false);
      if (c.kind === 'p') sd.props.push({ id: idOf[w], key: c.key, x, at: 0 });
      else sd.chars.push({ id: idOf[w], preset: c.key, x, enter: n > 1 ? (right ? 'right' : 'left') : undefined, flip: right });
    });
    /* narration lines become captions on top of the scene (first three, wrapped) */
    let y = 64; const caps = [];
    narr.slice(0, 3).forEach(t => { String(t).replace(/(.{1,44})(\s+|$)/g, (_, a) => { if (a.trim()) caps.push(a.trim()); return ''; }); });
    caps.slice(0, 5).forEach(t => { sd.texts.push({ str: t, size: 34, y, color: '#ffffff', at: 0 }); y += 44; });
    const hint = narr.join(' '); PL_SFX.slice(0, 7).filter(([k, re]) => re.test(hint)).slice(0, 2).forEach(([k]) => sd.events.push({ sfx: k, with: false }));
    sc.items.forEach(it => { if (it.t === 'say' && idOf[it.who]) sd.events.push({ say: idOf[it.who], text: it.text, expr: it.expr }); });
    if (!sd.events.length) sd.events.push({ wait: Math.min(8, 2 + narr.join(' ').length * .05) });
    story.scenes.push(sd);
  });
  return story;
}

/* ---- the "Paste story" panel ---- */
function pasteInit(d, $, msg) {
  const st = { plan: null, cast: {}, bgs: [] };
  const optCast = cur => {
    const ch = CHAR_PRESETS.map(p => `<option value="c:${pEsc(p.name)}" ${cur.kind === 'c' && cur.key === p.name ? 'selected' : ''}>${pEsc(p.name)}</option>`).join('');
    const pr = PROPS.map(p => `<option value="p:${pEsc(p.id)}" ${cur.kind === 'p' && cur.key === p.id ? 'selected' : ''}>${pEsc(p.name)}</option>`).join('');
    return `<optgroup label="People">${ch}</optgroup><optgroup label="Props, animals, ghosts">${pr}</optgroup>`;
  };
  const render = () => {
    const box = $('#psCast'), plan = st.plan;
    if (!plan || !plan.scenes.length) { box.innerHTML = '<p class="hint">Paste a story above. The people, scenes and backgrounds will appear here.</p>'; return; }
    const lines = plan.scenes.reduce((a, s) => a + s.items.filter(x => x.t === 'say').length, 0);
    box.innerHTML = `<p class="hint" style="margin:6px 0">${plan.scenes.length} scenes, ${lines} dialogue lines, ${plan.speakers.length} speakers. Change a character below and the whole story updates.</p>
      <div class="field"><label>Who plays whom</label>${plan.speakers.map((s, i) => `<div class="row" style="margin:3px 0;gap:8px;flex-wrap:wrap"><span style="min-width:110px"><b>${pEsc(s.name)}</b> <span class="hint">${s.lines} lines</span></span><select data-pcast="${i}" aria-label="Character for ${pEsc(s.name)}" style="flex:1;min-width:150px">${optCast(st.cast[s.name])}</select></div>`).join('') || '<p class="hint">No "Name: line" dialogue found. The text will be shown as captions.</p>'}</div>
      <div class="field"><label>Scenes and backgrounds</label>${plan.scenes.map((s, i) => `<div class="row" style="margin:3px 0;gap:8px;flex-wrap:wrap"><span style="min-width:110px">${pEsc(s.name).slice(0, 28)} <span class="hint">${s.items.length} lines</span></span><select data-pbg="${i}" aria-label="Background for scene ${i + 1}" style="flex:1;min-width:150px">${BGS.map(b => `<option value="${b.id}" ${(st.bgs[i] || s.bg) === b.id ? 'selected' : ''}>${pEsc(b.name)}</option>`).join('')}</select></div>`).join('')}</div>`;
    box.querySelectorAll('[data-pcast]').forEach(sel => sel.onchange = () => { const nm = plan.speakers[+sel.dataset.pcast].name, v = sel.value, k = v.slice(0, 1); st.cast[nm] = { kind: k, key: v.slice(2) }; });
    box.querySelectorAll('[data-pbg]').forEach(sel => sel.onchange = () => { st.bgs[+sel.dataset.pbg] = sel.value; });
  };
  let tm = 0;
  const read = () => { const old = st.cast; st.plan = plainParse($('#psText').value); st.cast = plainDefaults(st.plan, old); Object.keys(st.cast).forEach(k => { if (!st.plan.speakers.some(s => s.name === k)) delete st.cast[k]; }); st.bgs = []; render(); };
  $('#psText').addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(read, 350); });
  $('#psRead').onclick = read;
  render();
  return { build() { if (!st.plan) read(); if (!st.plan || !st.plan.scenes.length) return null; return plainBuild(st.plan, st.cast, st.bgs); } };
}
