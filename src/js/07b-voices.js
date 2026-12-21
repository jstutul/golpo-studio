/* ===== Computer voices: offline eSpeak-NG (Bangla), a different voice for every character ===== */
const VOICES = {
  man: { name: 'Man', v: 'bn+m3', pitch: 38, rate: 165 }, woman: { name: 'Woman', v: 'bn+f2', pitch: 62, rate: 170 },
  boy: { name: 'Boy', v: 'bn+m2', pitch: 85, rate: 185 }, girl: { name: 'Girl', v: 'bn+f4', pitch: 92, rate: 185 },
  oldman: { name: 'Old man', v: 'bn+grandpa', pitch: 30, rate: 140 }, oldwoman: { name: 'Old woman', v: 'bn+grandma', pitch: 50, rate: 140 },
  villain: { name: 'Villain', v: 'bn+m5', pitch: 28, rate: 150 }, ghost: { name: 'Ghost', v: 'bn+Demonic', pitch: 18, rate: 120 },
  whisper: { name: 'Whisper', v: 'bn+whisper', pitch: 40, rate: 150 }, robot: { name: 'Robot', v: 'bn+robosoft', pitch: 50, rate: 160 }
};
const GHOSTY = ['ghost', 'jinn', 'petni', 'skeleton', 'mamdo', 'shakchunni', 'kobondho', 'bhoot'];
function autoVoiceFor(c, propKey) {
  if (propKey) return GHOSTY.includes(propKey) ? 'ghost' : 'robot';
  c = { ...defaultChar(), ...c };
  const grey = c.hairC === HAIRC[5], femaleLook = c.lash || c.top === 'saree' || c.top === 'dress' || c.hair === 'hijab' || c.hair === 'pigtails' || c.hair === 'long' || c.hair === 'bun';
  if (c.body === 'kid') return femaleLook ? 'girl' : 'boy';
  if (femaleLook) return grey ? 'oldwoman' : 'woman';
  return grey || (c.beard && c.topi) ? 'oldman' : 'man';
}
function voiceCfg(o, override) {
  const v = override || (o && o.voice) || {}, pre = VOICES[v.preset] ? v.preset : (o && o.kind === 'char' ? autoVoiceFor(o.char) : o && o.key ? autoVoiceFor(null, o.key) : 'man'), b = VOICES[pre];
  return { preset: pre, v: b.v, pitch: clamp(v.pitch == null ? b.pitch : +v.pitch, 0, 99), rate: clamp(v.rate == null ? b.rate : +v.rate, 80, 300) };
}
let TTS = null;
function ttsEngine() {
  if (TTS) return TTS;
  const dec = id => { const bin = atob(window.__TTS[id]), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };
  TTS = (async () => {
    const sc = document.createElement('script'); sc.textContent = new TextDecoder().decode(dec('ttsJs')); document.head.appendChild(sc);
    const data = dec('ttsData').buffer, M = await window.__espeakFactory({ getPreloadedPackage: () => data });
    return { M, w: new M.eSpeakNGWorker() };
  })();
  TTS.catch(() => { TTS = null; });
  return TTS;
}
function wavBlob(s16, sr) {
  const n = s16.length, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), ws = (o, t) => { for (let i = 0; i < t.length; i++) v.setUint8(o + i, t.charCodeAt(i)); };
  ws(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); ws(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); ws(36, 'data'); v.setUint32(40, n * 2, true);
  new Int16Array(b, 44, n).set(s16); return new Blob([b], { type: 'audio/wav' });
}
async function ttsAsset(text, cfg, label) {
  const { w } = await ttsEngine(); w.set_voice(cfg.v, 'bn'); w.set_pitch(cfg.pitch); w.set_rate(cfg.rate); w.set_range(50);
  const clean = String(text).replace(/["“”]/g, '').replace(/\s+/g, ' ').trim(), chunks = []; let n = 0;
  w.synthesize(clean, a => { if (a.length) { chunks.push(a); n += a.length; } return 0; });
  if (!n) throw new Error('The voice made no sound for this text.');
  let s = new Int16Array(n), o = 0; chunks.forEach(c => { s.set(c, o); o += c.length; });
  const sr = w.samplerate || 22050; let a = 0, z = n - 1; while (a < n && Math.abs(s[a]) < 500) a++; while (z > a && Math.abs(s[z]) < 500) z--;
  s = s.slice(Math.max(0, a - Math.floor(sr * .05)), Math.min(n, z + Math.floor(sr * .14)));
  return addAsset('audio', wavBlob(s, sr), label || 'Computer voice');
}
const ttsErr = e => 'Computer voices could not start here (' + ((e && e.message) || e) + '). Open the downloaded HTML file in Chrome or Edge and try again.';
async function makeVoiceLine(o, text) {
  const btn = $('[data-d=tts]'); if (btn) { btn.disabled = true; btn.textContent = 'Making voice...'; }
  try { const a = await ttsAsset(text, voiceCfg(o), o.name + ' voice'); pushVoice(o, text, a.id, a.dur + .1); }
  catch (e) { toast(ttsErr(e), 7000); }
  finally { const b2 = $('[data-d=tts]'); if (b2) { b2.disabled = false; b2.textContent = 'Make voice from text'; } }
}
async function testVoice(o) {
  const ta = $('#dlgText'), text = (ta && ta.value.trim()) || 'আমি এই গলায় কথা বলব। কেমন শোনাচ্ছে?';
  try { const a = await ttsAsset(text, voiceCfg(o), 'test'); S.assets.delete(a.id); ensureAudio(); if (A.ctx.state === 'suspended') A.ctx.resume(); const src = A.ctx.createBufferSource(); src.buffer = a.buf; src.connect(A.master); src.start(); }
  catch (e) { toast(ttsErr(e), 7000); }
}
/* Give a voice to every written line in the project that has no sound yet. */
async function voiceAllLines(scope) {
  const scenes = scope === 'scene' ? [scene()] : S.p.scenes, todo = []; scenes.forEach(sc => sc.clips.forEach(c => { if (c.type === 'voice' && c.text && !c.asset) todo.push([sc, c]); }));
  if (!todo.length) { toast('Every line already has a voice.'); return; }
  commit(); let done = 0;
  try {
    for (const [sc, c] of todo) {
      const o = sc.objs.find(q => q.id === c.objId); if (!o) continue;
      toast('Making voices ' + (++done) + ' of ' + todo.length + '...', 1500);
      const a = await ttsAsset(c.text, voiceCfg(o), o.name + ' voice'); c.asset = a.id; c.dur = Math.round((a.dur + .1) * 10) / 10;
    }
  } catch (e) { toast(ttsErr(e), 7000); }
  scenes.forEach(sc => { const v = sc.clips.filter(c => c.type === 'voice').sort((x, y) => x.start - y.start); let end = 0; v.forEach(c => { if (c.start < end) c.start = Math.round((end + .15) * 10) / 10; end = c.start + c.dur; if (end + .3 > sc.dur) sc.dur = Math.min(120, Math.ceil((end + .3) * 2) / 2); }); });
  refreshAll(); markDirty(); toast('Voices added. Lines that overlapped were moved later.', 4500);
}
/* Story writer: make the voices first so the scene timing follows the real length of every line. */
async function voiceStory(story, progress) {
  const cache = new Map(), vo = story.voices || {}; let total = 0, n = 0;
  story.scenes.forEach(sd => (sd.events || []).forEach(ev => { if (ev.say != null && ev.text) total++; }));
  for (const sd of story.scenes) {
    const who = {}; (sd.chars || []).forEach(c => { const pr = presetByName(c.preset); who[String(c.id || (pr && pr.name) || '').toLowerCase()] = pr ? { preset: autoVoiceFor(pr.c) } : null; });
    (sd.props || []).forEach(q => { if (q.id) who[String(q.id).toLowerCase()] = { preset: autoVoiceFor(null, q.key) }; });
    for (const ev of (sd.events || [])) {
      if (ev.say == null || !ev.text) continue; const id = String(ev.say).toLowerCase(); n++;
      const base = who[id]; if (!base && !vo[id]) continue;
      const ov = { ...(base || {}), ...(vo[id] || {}) }, cfg = voiceCfg(null, ov), key = cfg.v + '|' + cfg.pitch + '|' + cfg.rate + '|' + ev.text;
      progress && progress(n, total);
      if (!cache.has(key)) { const a = await ttsAsset(ev.text, cfg, id + ' voice'); cache.set(key, { asset: a.id, dur: a.dur }); await new Promise(r => setTimeout(r, 0)); }
      ev.__voice = cache.get(key); ev.__vcfg = { preset: cfg.preset, pitch: cfg.pitch, rate: cfg.rate };
    }
  }
}

/* ---- dialogue ---- */
let REC = null;
function estDur(text) { return Math.max(1.2, Math.round((String(text).trim().split(/\s+/).length * .42 + .5) * 10) / 10); }
function pushVoice(o, text, asset, dur) {
  commit(); const sc = scene(); const c = { id: uid(), type: 'voice', objId: o.id, start: snapT(S.t), dur: dur || estDur(text), asset: asset || null, text: text || '', tts: false, vol: 1 };
  sc.clips.push(c); S.selClip = c.id; const end = c.start + c.dur; if (end > sc.dur) sc.dur = Math.min(120, Math.ceil(end * 2) / 2);
  refreshAll(); markDirty(); return c;
}
async function dialogueAction(a) {
  const o = selObj(); if (!o) return; const ta = $('#dlgText'), text = ta ? ta.value.trim() : '';
  if (a === 'tts') { if (!text) { toast('Type the line first'); return; } await makeVoiceLine(o, text); return; }
  if (a === 'vtest') { await testVoice(o); return; }
  if (a === 'add') { if (!text) { toast('Type the line first'); return; } pushVoice(o, text, null); return; }
  if (a === 'up') { pickFile('audio/*', async f => { const asset = await addAsset('audio', f, f.name); if (asset.err) { toast('Could not read that audio file'); return; } pushVoice(o, text, asset.id, asset.dur); }); return; }
  if (a === 'rec') {
    const btn = $('#recBtn');
    if (REC) { const r = REC; REC = null; btn.innerHTML = ic('mic') + ' Record voice'; const blob = await r.stop(); const asset = await addAsset('audio', blob, 'Recording'); if (asset.err) { toast('That recording could not be read'); return; } pushVoice(o, text, asset.id, asset.dur); return; }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { toast('Recording is not available here. Use Upload audio instead.', 4200); return; }
    try { REC = await recordStart(); btn.innerHTML = ic('stop') + ' Stop'; btn.classList.add('on'); toast('Recording... press Stop when done', 3000); }
    catch (err) { REC = null; toast('The microphone is blocked here. Upload an audio file, or open the downloaded HTML file on your computer to record.', 6000); }
  }
}
