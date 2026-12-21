/* ===== Extras: built-in music, watermark, subtitles file, storyboard ===== */
async function buildMusic(name) {
  if (MUS[name]) return MUS[name];
  const sr = 22050, oc = new OfflineAudioContext(1, sr * 16, sr), out = oc.createGain(); out.gain.value = .85; out.connect(oc.destination);
  const tone = (type, f, t, d, v, a) => { const o = oc.createOscillator(), g = oc.createGain(); o.type = type; o.frequency.value = f; a = a || .02; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g); g.connect(out); o.start(t); o.stop(t + d + .05); };
  const mf = n => 440 * Math.pow(2, (n - 69) / 12);
  if (name === 'horror') {
    [55, 58.3, 82.4].forEach((f, i) => { const o = oc.createOscillator(), lp = oc.createBiquadFilter(), g = oc.createGain(), l = oc.createOscillator(), lg = oc.createGain(); o.type = 'sawtooth'; o.frequency.value = f; lp.type = 'lowpass'; lp.frequency.value = 260; l.frequency.value = 1 / 8 + i / 16; lg.gain.value = 120; l.connect(lg); lg.connect(lp.frequency); g.gain.value = i === 2 ? .05 : .13; o.connect(lp); lp.connect(g); g.connect(out); o.start(0); l.start(0); });
    [[2.4, 1318], [5.9, 987], [9.4, 1244], [13.1, 740]].forEach(([t, f]) => tone('sine', f, t, 3, .05, .01));
    for (let k = 0; k < 10; k++) { tone('sine', 52, k * 1.6, .3, .35, .01); tone('sine', 46, k * 1.6 + .3, .3, .25, .01); }
  } else if (name === 'happy') {
    const chords = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]], mel = [72, 76, 79, 76, 72, 76, 79, 84];
    for (let bar = 0; bar < 8; bar++) { const ch = chords[bar % 4], t0 = bar * 2; tone('triangle', mf(ch[0] - 12), t0, .45, .22); tone('triangle', mf(ch[0] - 12), t0 + 1, .45, .18);
      for (let i = 0; i < 4; i++) { tone('triangle', mf(ch[i % 3] + 12), t0 + i * .5, .35, .1); }
      tone('square', mf(mel[(bar + 0) % 8] + (bar % 4 === 3 ? -2 : 0)), t0 + 1.5, .4, .035); }
  } else if (name === 'sad') {
    const chords = [[57, 60, 64], [53, 57, 60], [48, 55, 60], [55, 59, 62]], mel = [76, 74, 72, 71];
    chords.forEach((ch, i) => { const t0 = i * 4; ch.forEach(n => tone('sine', mf(n), t0, 4.2, .1, .6)); tone('sine', mf(ch[0] - 12), t0, 4.2, .16, .3); tone('triangle', mf(mel[i]), t0 + 1, 2.4, .07, .3); tone('triangle', mf(mel[i] - 2), t0 + 2.6, 1.4, .05, .2); });
  }
  const b = await oc.startRendering(); MUS[name] = b; return b;
}
function playMusicBuf(buf, vol, when, off) {
  const ctx = A.ctx, src = ctx.createBufferSource(), g = ctx.createGain(); src.buffer = buf; src.loop = true; g.gain.value = vol; src.connect(g); g.connect(A.master); src.start(when, off % buf.duration); A.src.push(src); return src;
}
function previewMusic(name) { ensureAudio(); const b = MUS[name]; if (!b) return; const s = playMusicBuf(b, S.p.music.vol, A.ctx.currentTime + .02, 0); s.stop(A.ctx.currentTime + 5); }

function drawWM(ctx) {
  const w = S.p.wm; if (!w || (!w.text && !w.asset)) return;
  ctx.save(); ctx.globalAlpha = w.op == null ? .7 : w.op; const pad = 24, pos = w.pos || 'br', right = pos.endsWith('r'), bottom = pos[0] === 'b';
  const a = w.asset && S.assets.get(w.asset); let img = null, ww = 0, hh = 0;
  if (a && a.img && a.img.naturalWidth) { hh = 64; ww = a.img.naturalWidth * hh / a.img.naturalHeight; img = a.img; }
  let tw = 0; if (w.text) { ctx.font = '700 30px ' + FONT; tw = ctx.measureText(w.text).width; }
  const gap = img && w.text ? 10 : 0, total = ww + gap + tw, x0 = right ? W - pad - total : pad, ym = bottom ? H - pad - 32 : pad + 32;
  if (img) ctx.drawImage(img, x0, ym - hh / 2, ww, hh);
  if (w.text) { ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(0,0,0,.65)'; ctx.strokeText(w.text, x0 + ww + gap, ym); ctx.fillStyle = '#fff'; ctx.fillText(w.text, x0 + ww + gap, ym); }
  ctx.restore();
}

function exportSrt() {
  const ts = t => { const ms = Math.round(t * 1000), h = Math.floor(ms / 36e5), m = Math.floor(ms % 36e5 / 6e4), s = Math.floor(ms % 6e4 / 1e3), z = ms % 1e3, p = (n, l) => String(n).padStart(l || 2, '0'); return p(h) + ':' + p(m) + ':' + p(s) + ',' + p(z, 3); };
  const rows = []; let n = 1;
  S.p.scenes.forEach((sc, i) => { const ss = sceneStart(i); sc.clips.filter(c => c.type === 'voice' && c.text).sort((a, b) => a.start - b.start).forEach(c => rows.push(n++ + '\n' + ts(ss + c.start) + ' --> ' + ts(ss + c.start + c.dur) + '\n' + c.text + '\n')); });
  if (!rows.length) { toast('Add some dialogue lines first. Subtitles come from them.', 4000); return; }
  saveFile(new Blob(['\ufeff' + rows.join('\n')], { type: 'text/plain' }), safeName() + '.srt');
}

function storyboard() {
  if (S.playing) stopPlay();
  const off = document.createElement('canvas'); off.width = W; off.height = H; const octx = off.getContext('2d'), th = document.createElement('canvas'); th.width = 320; th.height = 180; const tc = th.getContext('2d');
  const imgs = S.p.scenes.map(sc => { try { renderScene(octx, sc, Math.min(sc.dur * .5, 4), { noTrans: true }); } catch (e) { octx.clearRect(0, 0, W, H); } tc.drawImage(off, 0, 0, 320, 180); return th.toDataURL('image/jpeg', .72); });
  const n = S.p.scenes.length, d = $('#dlg');
  d.innerHTML = `<div class="dlg" style="width:100%"><header><h2>Storyboard</h2><button class="btn sm" data-x="close">Close</button></header><div class="dlgbody">
  <p class="hint" style="margin-top:0">All scenes in order, ${fmtT(totalDur())} in total. Open a scene to edit it, or change the order.</p>
  <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(200px,1fr));gap:12px">${S.p.scenes.map((sc, i) => `<div style="border:1px solid var(--line);border-radius:8px;overflow:hidden;background:var(--panel2);min-width:0">
    <img src="${imgs[i]}" alt="Scene ${i + 1}" style="width:100%;display:block;cursor:pointer" data-sb="open" data-i="${i}">
    <div style="padding:7px 8px"><div style="font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${i + 1}. ${esc(sc.name)}</div><div class="hint">${fmtT(sc.dur)}${sc.cam ? ' · camera' : ''}${sc.trans && sc.trans !== 'none' && i ? ' · ' + sc.trans : ''}</div>
    <div class="row" style="margin-top:6px;gap:4px;flex-wrap:wrap"><button class="btn sm" data-sb="left" data-i="${i}" ${i === 0 ? 'disabled' : ''} aria-label="Move earlier">&larr;</button><button class="btn sm" data-sb="right" data-i="${i}" ${i === n - 1 ? 'disabled' : ''} aria-label="Move later">&rarr;</button><button class="btn sm" data-sb="dup" data-i="${i}">Copy</button><button class="btn sm danger" data-sb="del" data-i="${i}">Delete</button></div></div></div>`).join('')}</div></div>
  <footer><button class="btn" data-x="close">Close</button></footer></div>`;
  if (!d.open) d.showModal();
}
$('#dlg').addEventListener('click', e => {
  const b = e.target.closest('[data-sb]'); if (!b) return; const i = +b.dataset.i, a = b.dataset.sb; S.si = i; S.t = 0; S.sel = null; S.selClip = null;
  if (a === 'open') { closeDlg(); refreshAll(); return; }
  if (a === 'left') moveScene(-1); else if (a === 'right') moveScene(1); else if (a === 'dup') dupScene(); else if (a === 'del') delScene();
  storyboard();
});
$('#btnBoard').addEventListener('click', storyboard);
