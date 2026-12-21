/* ===== Horror example: "তান্ত্রিকের শাপ" (6 scenes, ~58 seconds) ===== */
Object.assign(SFX_DUR, { thunder: 2.4, creak: 1, wail: 2.4, heartbeat: 1.7, owl: 1, howl: 2.6 });
function horrorProject() {
  const p = newProject(); p.name = 'তান্ত্রিকের শাপ'; p.subs = 'bubble';
  const preset = n => ({ ...defaultChar(), ...CHAR_PRESETS.find(q => q.name === n).c });
  const ch = (name, x, y, flip) => { const o = mkObj('char', name, { char: preset(name) }, x, y == null ? GROUND : y); if (flip) o.flip = true; return o; };
  const pr = (key, x, y, s) => { const o = mkObj('prop', propById(key).name, { key }, x, y); if (s) o.keys[0].s = s; return o; };
  const tx = (str, size, x, y, col) => mkObj('text', 'Text', { text: { str, size, color: col || '#ffffff', bold: true, outline: true } }, x, y);
  const K = (o, t, patch, e) => { const b = evalObj(o, t); o.keys.push(mkKey(t, patch.x == null ? b.x : patch.x, patch.y == null ? b.y : patch.y, patch.s == null ? b.s : patch.s, patch.r == null ? b.r : patch.r, patch.o == null ? b.o : patch.o, e || 'linear')); o.keys.sort((a, c) => a.t - c.t); };
  const ST = (o, t, expr, pose) => { o.states.push({ t, expr, pose: pose || stateAt(o, t).pose }); o.states.sort((a, b) => a.t - b.t); };
  const say = (sc, o, start, dur, text) => sc.clips.push({ id: uid(), type: 'voice', objId: o.id, start, dur, asset: null, text, tts: false, vol: 1 });
  const fx = (sc, name, start) => sc.clips.push({ id: uid(), type: 'sfx', sfx: name, start, dur: SFX_DUR[name], vol: 1, text: '' });
  const mk = (name, dur, bg, trans, effects) => { const s = newScene(name); s.dur = dur; s.bg = { type: 'preset', id: bg, color: '#000', asset: null }; s.trans = trans || 'none'; s.fx = effects || {}; return s; };
  const still = (o, x, y) => { o.keys = [mkKey(0, x, y, 1, 0, 1, 'linear')]; return o; };
  const comeIn = (o, fromX, toX, t0, t1, y) => { o.keys = [mkKey(0, fromX, y == null ? GROUND : y, 1, 0, 1, 'linear'), mkKey(t0, fromX, y == null ? GROUND : y, 1, 0, 1, 'linear'), mkKey(t1, toX, y == null ? GROUND : y, 1, 0, 1, 'linear')]; return o; };
  const appear = (o, t0, t1) => { const b = o.keys[0]; o.keys = [mkKey(0, b.x, b.y, b.s, 0, 0, 'linear'), mkKey(t0, b.x, b.y, b.s, 0, 0, 'linear'), mkKey(t1, b.x, b.y, b.s, 0, 1, 'linear')]; return o; };

  /* 1. title */
  const s1 = mk('Title', 6, 'hauntedhill', 'none', { vig: true, fog: true, flick: true }); s1.fadeIn = true;
  const t1 = tx('তান্ত্রিকের শাপ', 120, W / 2, 230, '#ff4d4d'); appear(t1, .6, 1.8);
  const t1b = tx('একটি ভয়ের গল্প', 54, W / 2, 330, '#ffffff'); appear(t1b, 1.8, 2.8);
  s1.objs.push(pr('nightbat', 280, 240), pr('nightbat', 980, 180), t1, t1b); fx(s1, 'howl', .3); fx(s1, 'thunder', 3.2);

  /* 2. forest road */
  const s2 = mk('Forest road', 10, 'darkforest', 'fade', { vig: true, fog: true, flick: true });
  const rahim = comeIn(ch('Rahim', 0, GROUND), -170, 470, 0, 3.4), tanvir = comeIn(ch('Tanvir', 0, GROUND), -360, 290, 0, 3.4);
  rahim.states = [{ t: 0, expr: 'neutral', pose: 'stand' }, { t: 3.6, expr: 'scared', pose: 'stand' }]; tanvir.states = [{ t: 0, expr: 'happy', pose: 'stand' }, { t: 7, expr: 'laugh', pose: 'hips' }, { t: 9, expr: 'scared', pose: 'stand' }];
  s2.objs.push(pr('deadtree', 1130, 660, 1.2), pr('owl', 1060, 400), tanvir, rahim);
  say(s2, rahim, 3.7, 3.2, 'এত রাতে শ্মশানের পাশ দিয়ে আসা ঠিক হলো না...'); say(s2, tanvir, 7, 2.6, 'ভয় পাস কেন? ভূত বলে কিছু নেই!'); fx(s2, 'owl', 3.4); fx(s2, 'creak', 9);

  /* 3. graveyard */
  const s3 = mk('Graveyard', 10, 'graveyard', 'slideL', { vig: true, fog: true, light: true });
  const r3 = still(ch('Rahim', 0, GROUND), 330, GROUND), t3 = still(ch('Tanvir', 0, GROUND), 190, GROUND), g3 = pr('ghost', 1000, GROUND);
  g3.keys = [mkKey(0, 1000, GROUND, 1, 0, 0, 'linear'), mkKey(2.6, 1000, GROUND, 1, 0, 0, 'linear'), mkKey(3.6, 980, GROUND, 1, 0, 1, 'linear'), mkKey(8.4, 660, GROUND, 1.15, 0, 1, 'linear')];
  r3.states = [{ t: 0, expr: 'neutral', pose: 'stand' }, { t: 3.7, expr: 'scared', pose: 'point' }]; t3.states = [{ t: 0, expr: 'happy', pose: 'stand' }, { t: 5.8, expr: 'scared', pose: 'cheer' }];
  K(r3, 8.4, {}); K(r3, 9.9, { x: -200 }); K(t3, 8.4, {}); K(t3, 9.9, { x: -360 });
  s3.objs.push(pr('tombstone', 560, 640), pr('tombstone', 820, 650), pr('moon', 1060, 250), g3, t3, r3);
  fx(s3, 'thunder', 2.6); fx(s3, 'wail', 3.6); fx(s3, 'heartbeat', 5);
  say(s3, r3, 4, 2, 'ওই... ওই দেখ!'); say(s3, t3, 6, 2, 'মা গো! ভূত!!');

  /* 4. tantrik hut */
  const s4 = mk('Tantrik hut', 12, 'tantrikhut', 'wipe', { vig: true, flick: true });
  const r4 = comeIn(ch('Rahim', 0, GROUND), -170, 400, 0, 1.5), t4 = comeIn(ch('Tanvir', 0, GROUND), -420, 250, 0, 1.8), tan = still(ch('Tantrik', 0, GROUND, true), 880, GROUND);
  r4.states = [{ t: 0, expr: 'scared', pose: 'stand' }]; t4.states = [{ t: 0, expr: 'scared', pose: 'stand' }]; tan.states = [{ t: 0, expr: 'neutral', pose: 'stand' }, { t: 2.4, expr: 'happy', pose: 'point' }, { t: 8.4, expr: 'angry', pose: 'point' }]; tan.autoFace = false;
  s4.objs.push(pr('skull', 520, 640), pr('candle', 470, 650), pr('firepit', 640, 660, 1.1), pr('trishul', 1080, 660), pr('nimboo', 1180, 330), tan, t4, r4);
  say(s4, tan, 2.4, 3.4, 'ভয় পেও না, বাবারা। ওটা এক অতৃপ্ত আত্মা।'); say(s4, r4, 6, 2, 'বাবা, আমাদের বাঁচান!'); say(s4, tan, 8.4, 3.4, 'আমার মন্ত্রে ওকে মুক্তি দেব। চলো আমার সাথে!'); fx(s4, 'wail', .2); fx(s4, 'heartbeat', 6);

  /* 5. showdown */
  const s5 = mk('Showdown', 12, 'hauntedhill', 'zoom', { vig: true, fog: true, light: true, red: true });
  const r5 = still(ch('Rahim', 0, GROUND), 190, GROUND), t5 = still(ch('Tanvir', 0, GROUND), 80, GROUND), tn5 = still(ch('Tantrik', 0, GROUND), 620, GROUND), j5 = pr('jinn', 1020, GROUND), g5 = pr('ghost', 980, GROUND);
  r5.states = [{ t: 0, expr: 'scared', pose: 'stand' }]; t5.states = [{ t: 0, expr: 'scared', pose: 'stand' }]; tn5.states = [{ t: 0, expr: 'angry', pose: 'point' }, { t: 9.8, expr: 'happy', pose: 'stand' }]; tn5.autoFace = false; tn5.flip = false;
  j5.keys = [mkKey(0, 1020, GROUND, 1.1, 0, 0, 'linear'), mkKey(1.5, 1020, GROUND, 1.1, 0, 0, 'linear'), mkKey(2.6, 1020, GROUND, 1.1, 0, 1, 'linear'), mkKey(6.4, 1020, GROUND, 1.1, 0, 1, 'linear'), mkKey(8.6, 1020, GROUND, .05, 0, 0, 'in')];
  g5.keys = [mkKey(0, 980, GROUND, 1, 0, 0, 'linear'), mkKey(9.2, 980, GROUND, 1, 0, 0, 'linear'), mkKey(10, 980, GROUND, 1, 0, 1, 'linear'), mkKey(11.9, 980, GROUND - 160, 1, 0, 0, 'linear')];
  s5.objs.push(pr('trishul', 740, 660), j5, g5, tn5, t5, r5);
  fx(s5, 'wail', 2.4); say(s5, j5, 3, 2.4, 'কে আমার ঘুম ভাঙাল?'); fx(s5, 'thunder', 5.4); say(s5, tn5, 5.6, 2.8, 'চলে যা! এই মাটি তোর নয়!'); fx(s5, 'howl', 6.8); say(s5, tn5, 9.8, 2.1, 'যাও, এবার শান্তিতে ঘুমাও।');

  /* 6. morning */
  const s6 = mk('Morning', 8, 'village', 'fade', {}); s6.fadeOut = true;
  const r6 = still(ch('Rahim', 0, GROUND), 380, GROUND), t6 = still(ch('Tanvir', 0, GROUND), 540, GROUND), tn6 = still(ch('Tantrik', 0, GROUND, true), 820, GROUND);
  [r6, t6, tn6].forEach(o => { o.autoFace = false; o.states = [{ t: 0, expr: 'happy', pose: 'stand' }]; }); ST(t6, 4, 'laugh', 'hips');
  const e6 = tx('সমাপ্ত', 110, W / 2, 190); appear(e6, 5.2, 6.4);
  s6.objs.push(pr('sun', 1110, 180), pr('palm', 140, 660, 1.1), pr('cloud', 420, 160), tn6, t6, r6, e6);
  say(s6, r6, 1, 2.6, 'আর কখনো রাতে শ্মশানে যাব না!'); say(s6, t6, 3.8, 1.9, 'আমিও না... ভূত আছে!'); fx(s6, 'ding', 5.2);

  p.scenes = [s1, s2, s3, s4, s5, s6];
  return p;
}
function loadHorror() {
  if (S.playing) stopPlay(); commit(); S.p = horrorProject(); S.si = 0; S.t = 0; S.sel = null; S.selKey = null; S.selClip = null;
  $('#pname').value = S.p.name; refreshAll(); markDirty(); toast('Horror example loaded. Press Play. Ctrl+Z brings your old project back.', 4500);
}
$('#btnHorror').addEventListener('click', loadHorror);
