/* ===== Audio: assets, recording, lip-sync envelope, sound effects, playback mixing ===== */
const A = { ctx: null, master: null, rec: null, src: [], timers: [], sfx: {} };
const MUS = {};
const VOICE_FX = { '': ['Normal', 1], deep: ['Deep monster', .78], high: ['High (child)', 1.32], ghost: ['Ghost echo', .92], jinn: ['Jinn', .62], robot: ['Robot', 1] };
const rateOf = c => (VOICE_FX[c.fxv || ''] || [0, 1])[1];
const SFX_NAMES = { boing: 'Boing', pop: 'Pop', whoosh: 'Whoosh', ding: 'Ding', clap: 'Clap', bell: 'Rickshaw bell' };

function ensureAudio() {
  if (!A.ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; A.ctx = new AC();
    A.master = A.ctx.createGain(); A.master.connect(A.ctx.destination);
    A.rec = A.ctx.createMediaStreamDestination(); A.master.connect(A.rec);
    buildSfx(); if (typeof buildSfx2 === 'function') buildSfx2();
  }
  if (A.ctx.state === 'suspended') A.ctx.resume();
}
function mkBuf(sec, fn) {
  const sr = A.ctx.sampleRate, n = Math.floor(sec * sr), b = A.ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = fn(i / sr, i, sr); return b;
}
function buildSfx() {
  let ph = 0;
  A.sfx.boing = mkBuf(.7, (t, i, sr) => { const f = 250 * (1 + .55 * Math.sin(t * 42) * Math.exp(-4 * t)); ph += 2 * Math.PI * f / sr; return Math.sin(ph) * Math.exp(-4.5 * t) * .6; });
  ph = 0; A.sfx.pop = mkBuf(.14, (t, i, sr) => { ph += 2 * Math.PI * (160 + 900 * Math.exp(-40 * t)) / sr; return Math.sin(ph) * Math.exp(-28 * t) * .8; });
  let y = 0; A.sfx.whoosh = mkBuf(.9, (t) => { const a = .02 + .35 * Math.sin(Math.PI * t / .9); y += ((Math.random() * 2 - 1) - y) * a; return y * Math.pow(Math.sin(Math.PI * t / .9), 2) * 1.6; });
  A.sfx.ding = mkBuf(1.1, t => (Math.sin(2 * Math.PI * 1320 * t) * .5 + Math.sin(2 * Math.PI * 1980 * t) * .25) * Math.exp(-4.5 * t) * .7);
  A.sfx.clap = mkBuf(.5, t => { let v = 0;[0, .09, .17].forEach(s => { if (t >= s) v += (Math.random() * 2 - 1) * Math.exp(-38 * (t - s)); }); return v * .6; });
  A.sfx.bell = mkBuf(.9, t => { let v = 0;[0, .22].forEach(s => { if (t >= s) { const u = t - s; v += (Math.sin(2 * Math.PI * 2350 * u) + .5 * Math.sin(2 * Math.PI * 3520 * u)) * Math.exp(-11 * u); } }); return v * .4; });
}

/* Lip-sync analysis. Runs once per recording, at 30 frames a second.
   env: how open the mouth is (0..1), from loudness above the room's noise floor, with a fast attack and slower release so it looks like real jaw movement.
   shp: how wide the mouth is (0 = round "o/u", 1 = wide "ee/s"), from how much of the sound is high-pitched. */
function computeEnv(buf) {
  const ch = buf.getChannelData(0), sr = buf.sampleRate, step = Math.max(1, Math.floor(sr / 30)), n = Math.ceil(ch.length / step);
  const aL = 1 - Math.exp(-2 * Math.PI * 800 / sr), aH = 1 - Math.exp(-2 * Math.PI * 2400 / sr);
  const e = new Float32Array(n), ratio = new Float32Array(n); let lp = 0, hp = 0, peak = 0;
  for (let i = 0; i < n; i++) {
    let s = 0, sl = 0, sh = 0, c = 0; const end = Math.min(ch.length, (i + 1) * step);
    for (let j = i * step; j < end; j++) { const v = ch[j]; lp += aL * (v - lp); hp += aH * (v - hp); const hi = v - hp; s += v * v; sl += lp * lp; sh += hi * hi; c++; const av = v < 0 ? -v : v; if (av > peak) peak = av; }
    c = c || 1; e[i] = Math.sqrt(s / c); ratio[i] = sh / (sh + sl + 1e-12);
  }
  const sorted = Float32Array.from(e).sort(), floor = sorted[Math.floor(n * .1)] || 0, top = Math.max(.01, sorted[Math.floor(n * .92)] || .1);
  const gate = floor * 1.6 + top * .05, out = new Array(n), shp = new Array(n); let m = 0, w = .5;
  for (let i = 0; i < n; i++) {
    const sm = (e[i] * .5 + (e[i - 1] || 0) * .25 + (e[i + 1] || 0) * .25);
    let v = sm <= gate ? 0 : Math.min(1, (sm - gate) / Math.max(1e-4, top - gate) * 1.15);
    m += (v - m) * (v > m ? .75 : .38);                       // quick to open, slower to close
    out[i] = m < .05 ? 0 : m;
    const target = clamp(.1 + ratio[i] * 2.6, 0, 1);          // vowels (low) -> round, hissy sounds (high) -> wide
    w += (target - w) * .5; shp[i] = w;
  }
  computeEnv.lastShape = shp; computeEnv.lastPeak = peak;
  return out;
}
/* an SVG with no width/height (common in exports) has no size to draw at: give it one from its viewBox */
async function fixSvg(blob) {
  try {
    const doc = new DOMParser().parseFromString(await blob.text(), 'image/svg+xml'), el = doc.documentElement;
    if (!el || el.nodeName.toLowerCase() !== 'svg' || doc.querySelector('parsererror')) return blob;
    const num = v => { const m = /^\s*([\d.]+)\s*(px)?\s*$/.exec(v || ''); return m ? +m[1] : 0; };
    let w = num(el.getAttribute('width')), h = num(el.getAttribute('height'));
    const vb = (el.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number), hasVb = vb.length === 4 && vb[2] > 0 && vb[3] > 0;
    let hasVb2 = false;
    if (!(w && h)) {
      if (hasVb) { if (w) h = w * vb[3] / vb[2]; else if (h) w = h * vb[2] / vb[3]; else { w = vb[2]; h = vb[3]; } } else {
        /* no size at all: measure the drawing itself */
        try {
          const host = document.createElement('div'); host.style.cssText = 'position:absolute;left:-9999px;top:0;width:0;height:0;overflow:hidden'; const probe = document.importNode(el, true); host.appendChild(probe); document.body.appendChild(host);
          const bb = probe.getBBox(); host.remove();
          if (bb.width > 0 && bb.height > 0) { vb.splice(0, 4, bb.x, bb.y, bb.width, bb.height); el.setAttribute('viewBox', [bb.x, bb.y, bb.width, bb.height].map(r2).join(' ')); hasVb2 = true; w = w || bb.width; h = h || bb.height; if (w && !el.getAttribute('height')) h = w * bb.height / bb.width; }
        } catch (e) { /* fall back to a default size below */ }
        w = w || 300; h = h || 300;
      }
      el.setAttribute('width', r2(w)); el.setAttribute('height', r2(h)); if (!hasVb && !hasVb2) el.setAttribute('viewBox', '0 0 ' + r2(w) + ' ' + r2(h));
    }
    if (!el.getAttribute('xmlns')) el.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    return new Blob([new XMLSerializer().serializeToString(el)], { type: 'image/svg+xml' });
  } catch (e) { return blob; }
}
const isSvgFile = (blob, name) => (blob.type || '') === 'image/svg+xml' || /\.svg$/i.test(name || '');
let BMP_PX = 0;   /* pixels held in cached SVG bitmaps, kept under a limit */
async function addAsset(kind, blob, name, id) {
  if (kind === 'image' && isSvgFile(blob, name)) blob = await fixSvg(blob);
  id = id || uid(); const a = { id, kind, name: name || 'file', blob, url: URL.createObjectURL(blob) };
  if (kind === 'image') {
    a.img = new Image(); await new Promise(r => { a.img.onload = r; a.img.onerror = r; a.img.src = a.url; });
    /* draw an SVG once into a bitmap: drawing the vector again every frame is slow for big Flash-style art */
    if (isSvgFile(blob, name) && a.img.naturalWidth) {
      try {
        const nw = a.img.naturalWidth, nh = a.img.naturalHeight, k = clamp(1400 / Math.max(nw, nh), .05, 8), cw = Math.max(1, Math.round(nw * k)), ch = Math.max(1, Math.round(nh * k));
        if (BMP_PX + cw * ch < 60e6) { const c = document.createElement('canvas'); c.width = cw; c.height = ch; c.getContext('2d').drawImage(a.img, 0, 0, cw, ch); a.bmp = c; BMP_PX += cw * ch; }
      } catch (e) { /* keep the vector image */ }
    }
  }
  else { ensureAudio(); try { a.buf = await A.ctx.decodeAudioData(await blob.arrayBuffer()); a.env = computeEnv(a.buf); a.shp = computeEnv.lastShape; a.dur = a.buf.duration; a.gain = computeEnv.lastPeak > .01 ? clamp(.85 / computeEnv.lastPeak, 1, 4) : 1; } catch (e) { a.err = true; } }
  S.assets.set(id, a); if (typeof persistAsset === 'function') persistAsset(a); return a;
}

async function recordStart() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), mr = new MediaRecorder(stream), chunks = [];
  mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  const done = new Promise(res => { mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); res(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); }; });
  mr.start(); return { stop() { mr.stop(); return done; } };
}

function speak(text) {
  try {
    if (!window.speechSynthesis) return; const u = new SpeechSynthesisUtterance(text); u.lang = 'bn-BD'; u.rate = .95;
    const v = speechSynthesis.getVoices().find(x => /^bn/i.test(x.lang)); if (v) u.voice = v; speechSynthesis.speak(u);
  } catch (e) { /* no speech available */ }
}
function stopAudio() {
  A.src.forEach(s => { try { s.stop(); } catch (e) { /* already stopped */ } }); A.src = [];
  A.timers.forEach(clearTimeout); A.timers = [];
  try { window.speechSynthesis && speechSynthesis.cancel(); } catch (e) { /* ignore */ }
}
function startAudio(g0) {
  stopAudio(); const ctx = A.ctx; if (!ctx) return;
  const now = ctx.currentTime + .06;
  S.p.scenes.forEach((sc, i) => {
    const ss = sceneStart(i);
    sc.clips.forEach(c => {
      const gs = ss + c.start; let buf = null, ag = 1;
      if (c.type === 'sfx') buf = A.sfx[c.sfx]; else if (c.asset) { const a = S.assets.get(c.asset); buf = a && a.buf; if (a && c.type === 'voice') ag = a.gain || 1; }
      if (buf) {
        const rt = c.type === 'voice' ? rateOf(c) : 1, dur = Math.min(buf.duration / rt, c.dur || buf.duration / rt); if (gs + dur <= g0) return;
        const off = Math.max(0, g0 - gs), when = now + Math.max(0, gs - g0), src = ctx.createBufferSource(), g = ctx.createGain();
        src.buffer = buf; src.playbackRate.value = rt; g.gain.value = (c.vol == null ? 1 : c.vol) * ag;
        const tail = c.type === 'voice' && c.fxv ? voiceChain(ctx, src, c.fxv, when, when + dur - off) : src; tail.connect(g); g.connect(A.master); src.start(when, off * rt); src.stop(when + dur - off); A.src.push(src);
      } else if (c.type === 'voice' && c.tts && c.text && !S.exporting && gs + c.dur > g0) {
        A.timers.push(setTimeout(() => speak(c.text), Math.max(0, gs - g0) * 1000));
      }
    });
  });
  const m = S.p.music;
  if (!m.asset && m.preset) {
    if (MUS[m.preset]) playMusicBuf(MUS[m.preset], m.vol, now, g0);
    else buildMusic(m.preset).then(b => { if (S.playing && A.ctx) playMusicBuf(b, m.vol, A.ctx.currentTime + .05, gTime()); });
  }
  if (m.asset) {
    const a = S.assets.get(m.asset);
    if (a && a.buf) { const src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = a.buf; src.loop = true; g.gain.value = m.vol; src.connect(g); g.connect(A.master); src.start(now, g0 % a.buf.duration); A.src.push(src); }
  }
}
function voiceChain(ctx, src, kind, t0, t1) {
  const echo = (inp, dly, fb, wet) => { const out = ctx.createGain(), d = ctx.createDelay(1), f = ctx.createGain(), w = ctx.createGain(); d.delayTime.value = dly; f.gain.value = fb; w.gain.value = wet; inp.connect(out); inp.connect(d); d.connect(f); f.connect(d); d.connect(w); w.connect(out); return out; };
  if (kind === 'ghost') { const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2800; src.connect(lp); return echo(lp, .24, .45, .55); }
  if (kind === 'jinn') { const ws = ctx.createWaveShaper(), cur = new Float32Array(256); for (let i = 0; i < 256; i++) { const x = i / 128 - 1; cur[i] = Math.tanh(x * 4); } ws.curve = cur; src.connect(ws); return echo(ws, .16, .4, .5); }
  if (kind === 'robot') { const r = ctx.createGain(), o = ctx.createOscillator(); r.gain.value = 0; o.frequency.value = 62; o.type = 'square'; o.connect(r.gain); src.connect(r); o.start(t0); o.stop(t1 + .05); A.src.push(o); return r; }
  return src;
}
function previewSfx(name) { ensureAudio(); const s = A.ctx.createBufferSource(); s.buffer = A.sfx[name]; s.connect(A.master); s.start(); }
