/* ===== Example episode: "আম চুরির গল্প" (5 scenes, ~40 seconds) ===== */
const SFX_DUR = { boing: .7, pop: .14, whoosh: .9, ding: 1.1, clap: .5, bell: .9 };
function episodeProject() {
  const p = newProject(); p.name = 'আম চুরির গল্প'; p.subs = 'bubble';
  const preset = n => ({ ...defaultChar(), ...CHAR_PRESETS.find(q => q.name === n).c });
  const ch = (name, x, y, flip) => { const o = mkObj('char', name, { char: preset(name) }, x, y == null ? GROUND : y); if (flip) { o.flip = true; } return o; };
  const pr = (key, x, y, s) => { const o = mkObj('prop', propById(key).name, { key }, x, y); if (s) o.keys[0].s = s; return o; };
  const tx = (str, size, x, y) => mkObj('text', 'Text', { text: { str, size, color: '#ffffff', bold: true, outline: true } }, x, y);
  const K = (o, t, patch, e) => { const b = evalObj(o, t); o.keys.push(mkKey(t, patch.x == null ? b.x : patch.x, patch.y == null ? b.y : patch.y, patch.s == null ? b.s : patch.s, patch.r == null ? b.r : patch.r, patch.o == null ? b.o : patch.o, e || 'linear')); o.keys.sort((a, c) => a.t - c.t); };
  const ST = (o, t, expr, pose) => { o.states.push({ t, expr, pose: pose || stateAt(o, t).pose }); o.states.sort((a, b) => a.t - b.t); };
  const say = (sc, o, start, dur, text) => sc.clips.push({ id: uid(), type: 'voice', objId: o.id, start, dur, asset: null, text, tts: false, vol: 1 });
  const fx = (sc, name, start) => sc.clips.push({ id: uid(), type: 'sfx', sfx: name, start, dur: SFX_DUR[name], vol: 1, text: '' });
  const mk = (name, dur, bg, trans) => { const s = newScene(name); s.dur = dur; s.bg = { type: 'preset', id: bg, color: '#bfe6f5', asset: null }; s.trans = trans || 'none'; return s; };

  /* 1. title */
  const s1 = mk('Title', 6, 'village'); s1.fadeIn = true;
  s1.objs.push(pr('sun', 1100, 190), pr('palm', 150, 660, 1.1), pr('cloud', 400, 170), pr('mangotree', 1010, 660, 1.1));
  const t1 = tx('আম চুরির গল্প', 110, W / 2, 250); K(t1, 1.2, { y: 250 }); t1.keys[0] = mkKey(0, W / 2, 380, 1.3, 0, 0, 'out'); K(t1, 1.4, { y: 250, s: 1, o: 1 }, 'back');
  s1.objs.push(t1, tx('একটি ছোট কার্টুন', 54, W / 2, 360));
  fx(s1, 'whoosh', .4);

  /* 2. Rahim sees the mangoes */
  const s2 = mk('Mango tree', 10, 'village', 'fade');
  const tree = pr('mangotree', 1020, 660, 1.35), rahim = ch('Rahim', 300, GROUND), mina = ch('Mina', 700, GROUND);
  rahim.keys = [mkKey(0, -170, GROUND, 1, 0, 1, 'linear'), mkKey(2.2, 380, GROUND, 1, 0, 1, 'linear')]; ST(rahim, 2.3, 'surprised', 'point');
  mina.keys = [mkKey(0, W + 170, GROUND, 1, 0, 1, 'linear'), mkKey(3.4, W + 170, GROUND, 1, 0, 1, 'linear'), mkKey(6, 640, GROUND, 1, 0, 1, 'linear')]; mina.flip = false;
  ST(rahim, 5.2, 'laugh', 'hips'); ST(mina, 6.1, 'sad', 'ask');
  s2.objs.push(pr('sun', 1110, 180), pr('cloud', 280, 150), pr('fence', 640, 660), tree, mina, rahim);
  say(s2, rahim, 2.4, 2.6, 'ওয়াও! কত পাকা আম!'); say(s2, mina, 6.2, 3, 'ভাইয়া, চাচার আম নিও না!'); fx(s2, 'ding', 2.4);

  /* 3. the jump */
  const s3 = mk('The jump', 9, 'village', 'slideL');
  const tree3 = pr('mangotree', 1020, 660, 1.35), mango = pr('mango', 950, 330, 1), r3 = ch('Rahim', 380, GROUND), k3 = ch('Karim Chacha', W + 190, GROUND);
  mango.keys = [mkKey(0, 950, 330, 1, 0, 1, 'linear'), mkKey(3.2, 950, 330, 1, 0, 1, 'linear'), mkKey(3.8, 960, 630, 1, 40, 1, 'in')];
  K(r3, 2.0, { x: 560 }); K(r3, 2.4, { y: GROUND - 130 }, 'out'); K(r3, 2.8, { y: GROUND }, 'in'); K(r3, 3.2, { y: GROUND - 140 }, 'out'); K(r3, 3.6, { y: GROUND }, 'in'); K(r3, 4.6, { x: 820 });
  ST(r3, 1.9, 'happy', 'cheer'); ST(r3, 4.1, 'laugh', 'stand');
  k3.keys = [mkKey(0, W + 190, GROUND, 1, 0, 1, 'linear'), mkKey(4.8, W + 190, GROUND, 1, 0, 1, 'linear'), mkKey(6.6, 1080, GROUND, 1, 0, 1, 'linear')]; ST(k3, 6.8, 'angry', 'point');
  ST(r3, 6.9, 'sad', 'stand');
  s3.objs.push(pr('sun', 1110, 180), pr('cloud', 300, 170), tree3, mango, k3, r3);
  fx(s3, 'boing', 2.4); fx(s3, 'boing', 3.2); fx(s3, 'pop', 3.9);
  say(s3, r3, 1.0, 1.6, 'একটাই নেব, শুধু একটা!'); say(s3, k3, 6.9, 2.1, 'কে রে আমার গাছে?');

  /* 4. forgiveness */
  const s4 = mk('Chacha speaks', 9, 'paddy', 'wipe');
  const r4 = ch('Rahim', 420, GROUND), k4 = ch('Karim Chacha', 860, GROUND, true);
  r4.states = [{ t: 0, expr: 'sad', pose: 'stand' }, { t: 5.2, expr: 'happy', pose: 'stand' }]; k4.states = [{ t: 0, expr: 'neutral', pose: 'stand' }, { t: 1, expr: 'happy', pose: 'point' }, { t: 4.4, expr: 'laugh', pose: 'stand' }];
  k4.autoFace = false; r4.autoFace = false;
  s4.objs.push(pr('sun', 1100, 190), pr('cloud', 330, 160), pr('banana', 130, 660), r4, k4);
  say(s4, k4, 1.0, 3.3, 'আম চাইলেই দিতাম, বাবা। চুরি করতে নেই।'); say(s4, r4, 5.0, 3, 'আর কখনো করব না, চাচা।');

  /* 5. ending */
  const s5 = mk('Happy end', 8, 'sunset', 'circle'); s5.fadeOut = true;
  const r5 = ch('Rahim', 420, GROUND), m5 = ch('Mina', 640, GROUND), c5 = ch('Karim Chacha', 880, GROUND, true);
  [r5, m5, c5].forEach(o => { o.autoFace = false; o.states = [{ t: 0, expr: 'happy', pose: 'cheer' }]; });
  const hearts = [pr('heart', 640, 300, .8), pr('heart', 520, 360, .55), pr('heart', 780, 360, .55)];
  hearts.forEach((h, i) => { h.keys = [mkKey(0, h.keys[0].x, h.keys[0].y, 0, 0, 0, 'linear'), mkKey(1 + i * .3, h.keys[0].x, h.keys[0].y, 1, 0, 1, 'back')]; });
  const t5 = tx('চেয়ে নিলে সবাই খুশি', 80, W / 2, 150);
  s5.objs.push(r5, m5, c5, ...hearts, t5);
  say(s5, m5, 1.2, 2.2, 'আম খেতে খুব মজা!'); say(s5, r5, 3.6, 2.6, 'চেয়ে নিলে আরও মজা!'); fx(s5, 'clap', 1); fx(s5, 'ding', 5.6);

  p.scenes = [s1, s2, s3, s4, s5];
  return p;
}
function loadEpisode() {
  if (S.playing) stopPlay(); commit(); S.p = episodeProject(); S.si = 0; S.t = 0; S.sel = null; S.selKey = null; S.selClip = null;
  $('#pname').value = S.p.name; refreshAll(); markDirty(); toast('Example story loaded. Press Play. Ctrl+Z brings your old project back.', 4500);
}
$('#btnExample').addEventListener('click', loadEpisode);
