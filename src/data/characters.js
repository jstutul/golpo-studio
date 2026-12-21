/* ================================================================
   CHARACTERS  (ready-made people shown in the "Characters" tab)
   ----------------------------------------------------------------
   To add a new character, copy ONE line below, paste it at the end of the
   right section (or the bottom of this file), and change the values.
   A character is just a look. skin/hair/clothes come from the colour lists in
   js/02-draw-char.js (SKIN, HAIRC, CLOTHC).

     { name: 'My hero', c: { skin: SKIN[2], hair: 'short', hairC: HAIRC[0], eyes: 'round',
         body: 'normal', top: 'shirt', topC: CLOTHC[5], col2: CLOTHC[8],
         bottom: 'pants', botC: CLOTHC[9], shoes: '#2a2a2a' } },

   hair:   bald short side spiky long bun pigtails curly hijab
   eyes:   round big      body: normal kid big thin
   top:    tee shirt kurta dress saree      bottom: pants shorts lungi none
   extras: mustache beard glasses cap topi lash (set to true)
   grp2:   'family' | 'work' | 'school' puts it in that group of the library
   grp:    'horror' puts it in the Horror tab
   ================================================================ */


/* ---- Everyday characters ---- */
CHAR_PRESETS.push(
  { name: 'Rahim', c: { skin: SKIN[2], hair: 'short', hairC: HAIRC[0], eyes: 'big', body: 'kid', top: 'tee', topC: CLOTHC[0], col2: CLOTHC[2], bottom: 'shorts', botC: '#2c3e63', shoes: '#2a2a2a' } },
  { name: 'Mina', c: { skin: SKIN[1], hair: 'pigtails', hairC: HAIRC[0], eyes: 'big', body: 'kid', top: 'dress', topC: CLOTHC[1], col2: CLOTHC[2], bottom: 'none', botC: '#2c3e63', shoes: '#b23a48', lash: true } },
  { name: 'Karim Chacha', c: { skin: SKIN[3], hair: 'short', hairC: HAIRC[5], eyes: 'round', body: 'big', top: 'kurta', topC: CLOTHC[8], col2: CLOTHC[3], bottom: 'lungi', botC: CLOTHC[5], shoes: '#6b4423', beard: true, topi: true, glasses: true } },
  { name: 'Rina', c: { skin: SKIN[2], hair: 'bun', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'saree', topC: CLOTHC[7], col2: CLOTHC[2], bottom: 'none', botC: '#2c3e63', shoes: '#6b4423', lash: true } },
  { name: 'Shakil', c: { skin: SKIN[3], hair: 'spiky', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'shirt', topC: CLOTHC[5], col2: CLOTHC[8], bottom: 'pants', botC: CLOTHC[9], shoes: '#f2f2f2' } },
  { name: 'Dadi', c: { skin: SKIN[2], hair: 'bun', hairC: HAIRC[5], eyes: 'round', body: 'thin', top: 'saree', topC: CLOTHC[8], col2: CLOTHC[4], bottom: 'none', botC: '#2c3e63', shoes: '#6b4423', glasses: true } },
  { name: 'Master moshai', c: { skin: SKIN[1], hair: 'side', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'shirt', topC: CLOTHC[2], col2: CLOTHC[8], bottom: 'pants', botC: CLOTHC[9], shoes: '#2a2a2a', mustache: true, glasses: true } },
  { name: 'Daktar shaheb', grp2: 'work', c: { skin: SKIN[1], hair: 'side', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'shirt', topC: '#ffffff', col2: CLOTHC[5], bottom: 'pants', botC: CLOTHC[9], shoes: '#2a2a2a', glasses: true } },
  { name: 'Police', grp2: 'work', c: { skin: SKIN[2], hair: 'short', hairC: HAIRC[0], eyes: 'round', body: 'big', top: 'shirt', topC: '#6b7f9e', col2: CLOTHC[8], bottom: 'pants', botC: '#3a4660', shoes: '#2a2a2a', mustache: true, cap: true } },
  { name: 'Chashi bhai', grp2: 'work', c: { skin: SKIN[4], hair: 'short', hairC: HAIRC[0], eyes: 'round', body: 'thin', top: 'tee', topC: CLOTHC[8], col2: CLOTHC[2], bottom: 'lungi', botC: CLOTHC[3], shoes: '#6b4423', mustache: true } },
  { name: 'Rickshawala', grp2: 'work', c: { skin: SKIN[4], hair: 'curly', hairC: HAIRC[0], eyes: 'round', body: 'thin', top: 'tee', topC: CLOTHC[1], col2: CLOTHC[2], bottom: 'lungi', botC: CLOTHC[5], shoes: '#6b4423', mustache: true } },
  { name: 'Dokandar', grp2: 'work', c: { skin: SKIN[3], hair: 'bald', hairC: HAIRC[0], eyes: 'round', body: 'big', top: 'shirt', topC: CLOTHC[2], col2: CLOTHC[8], bottom: 'pants', botC: CLOTHC[9], shoes: '#2a2a2a', mustache: true } },
  { name: 'Shikkhika', grp2: 'work', c: { skin: SKIN[1], hair: 'bun', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'saree', topC: CLOTHC[3], col2: CLOTHC[2], bottom: 'none', botC: '#2c3e63', shoes: '#6b4423', lash: true, glasses: true } },
  { name: 'Ammu', grp2: 'family', c: { skin: SKIN[2], hair: 'bun', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'saree', topC: CLOTHC[6], col2: CLOTHC[2], bottom: 'none', botC: '#2c3e63', shoes: '#6b4423', lash: true } },
  { name: 'Abbu', grp2: 'family', c: { skin: SKIN[3], hair: 'side', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'shirt', topC: CLOTHC[3], col2: CLOTHC[8], bottom: 'pants', botC: CLOTHC[9], shoes: '#2a2a2a', mustache: true } },
  { name: 'Dadu', grp2: 'family', c: { skin: SKIN[2], hair: 'bald', hairC: HAIRC[5], eyes: 'round', body: 'thin', top: 'kurta', topC: CLOTHC[8], col2: CLOTHC[4], bottom: 'lungi', botC: CLOTHC[5], shoes: '#6b4423', beard: true, topi: true, glasses: true } },
  { name: 'Khuku (baby girl)', grp2: 'family', c: { skin: SKIN[1], hair: 'pigtails', hairC: HAIRC[0], eyes: 'big', body: 'kid', top: 'dress', topC: CLOTHC[7], col2: CLOTHC[2], bottom: 'none', botC: '#2c3e63', shoes: '#f2f2f2', lash: true } },
  { name: 'Tanvir (student)', grp2: 'school', c: { skin: SKIN[2], hair: 'short', hairC: HAIRC[0], eyes: 'big', body: 'kid', top: 'shirt', topC: '#ffffff', col2: CLOTHC[5], bottom: 'shorts', botC: '#26315a', shoes: '#2a2a2a' } },
  { name: 'Nusrat (student)', grp2: 'school', c: { skin: SKIN[1], hair: 'long', hairC: HAIRC[0], eyes: 'big', body: 'kid', top: 'shirt', topC: '#ffffff', col2: CLOTHC[5], bottom: 'pants', botC: '#26315a', shoes: '#2a2a2a', lash: true } },
  { name: 'Cricketer', grp2: 'school', c: { skin: SKIN[3], hair: 'spiky', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'tee', topC: CLOTHC[3], col2: CLOTHC[2], bottom: 'pants', botC: '#f2f2f2', shoes: '#f2f2f2', cap: true } },
  { name: 'Apa (hijab)', grp2: 'family', c: { skin: SKIN[2], hair: 'hijab', hairC: '#6c5ce7', eyes: 'round', body: 'normal', top: 'dress', topC: CLOTHC[4], col2: CLOTHC[2], bottom: 'none', botC: '#2c3e63', shoes: '#6b4423', lash: true } }
);

/* ---- More characters, props and backgrounds ---- */
CHAR_PRESETS.push(
  { name: 'Dokandar', c: { skin: SKIN[3], hair: 'short', hairC: HAIRC[0], eyes: 'round', body: 'big', top: 'shirt', topC: CLOTHC[4], col2: CLOTHC[8], bottom: 'lungi', botC: CLOTHC[1], shoes: '#6b4423', mustache: true } },
  { name: 'Rickshawalla', c: { skin: SKIN[4], hair: 'short', hairC: HAIRC[0], eyes: 'dot', body: 'thin', top: 'tee', topC: CLOTHC[8], col2: CLOTHC[2], bottom: 'lungi', botC: CLOTHC[2], shoes: '#3a3a3a', mustache: true } },
  { name: 'Nusrat', c: { skin: SKIN[1], hair: 'hijab', hairC: CLOTHC[5], eyes: 'big', body: 'normal', top: 'dress', topC: CLOTHC[6], col2: CLOTHC[8], bottom: 'none', botC: '#2c3e63', shoes: '#f2f2f2', lash: true } },
  { name: 'Maa', c: { skin: SKIN[2], hair: 'bun', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'saree', topC: CLOTHC[3], col2: CLOTHC[2], bottom: 'none', botC: '#2c3e63', shoes: '#6b4423', lash: true } },
  { name: 'Baba', c: { skin: SKIN[2], hair: 'short', hairC: HAIRC[1], eyes: 'round', body: 'big', top: 'kurta', topC: CLOTHC[5], col2: CLOTHC[8], bottom: 'pants', botC: CLOTHC[8], shoes: '#2a2a2a', topi: true, mustache: true } },
  { name: 'Tanvir', c: { skin: SKIN[2], hair: 'curly', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'tee', topC: CLOTHC[6], col2: CLOTHC[8], bottom: 'shorts', botC: CLOTHC[9], shoes: '#f2f2f2' } },
  { name: 'Apu', c: { skin: SKIN[1], hair: 'long', hairC: HAIRC[0], eyes: 'big', body: 'normal', top: 'shirt', topC: CLOTHC[7], col2: CLOTHC[8], bottom: 'pants', botC: '#2c3e63', shoes: '#b23a48', lash: true, glasses: true } },
  { name: 'Khoka', c: { skin: SKIN[0], hair: 'bald', hairC: HAIRC[0], eyes: 'big', body: 'kid', top: 'tee', topC: CLOTHC[2], col2: CLOTHC[8], bottom: 'shorts', botC: CLOTHC[5], shoes: '#d94f4f' } }
);

/* ---- Horror characters ---- */
CHAR_PRESETS.push(
  { name: 'Tantrik', grp: 'horror', c: { skin: SKIN[3], hair: 'long', hairC: HAIRC[5], eyes: 'big', body: 'big', top: 'kurta', topC: '#9b1c1c', col2: '#f2a516', bottom: 'lungi', botC: '#e8873a', shoes: '#3a2a20', beard: true } }
);

/* ---- More people: saree, chador / shawl, villagers, professions ---- */
CHAR_PRESETS.push(
  { name: 'Bou (red saree)', grp2: 'family', c: { skin: SKIN[2], hair: 'bun', hairC: HAIRC[0], eyes: 'big', body: 'normal', top: 'saree', topC: '#c62d3a', col2: '#f2c14e', bottom: 'pants', botC: '#9b1c28', shoes: '#6b4423', lash: true } },
  { name: 'Nani (white saree)', grp2: 'family', c: { skin: SKIN[1], hair: 'bun', hairC: HAIRC[5], eyes: 'round', body: 'normal', top: 'saree', topC: '#ffffff', col2: '#7a8fb5', bottom: 'pants', botC: '#e9e9e9', shoes: '#6b4423', glasses: true } },
  { name: 'Chadorwali (black chador)', grp2: 'family', c: { skin: SKIN[1], hair: 'short', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'dress', topC: '#2b2f3a', col2: '#555b6e', bottom: 'none', botC: '#2b2f3a', shoes: '#2a2a2a', lash: true, shawl: true, shawlHead: true, shawlC: '#2b2f3a' } },
  { name: 'Khala (shawl)', grp2: 'family', c: { skin: SKIN[2], hair: 'bun', hairC: HAIRC[1], eyes: 'round', body: 'big', top: 'saree', topC: '#58b368', col2: '#f2c14e', bottom: 'pants', botC: '#2f7d4a', shoes: '#6b4423', shawl: true, shawlC: '#d65db1' } },
  { name: 'Meye (school girl)', grp2: 'school', c: { skin: SKIN[2], hair: 'pigtails', hairC: HAIRC[0], eyes: 'big', body: 'kid', top: 'dress', topC: '#3f7fd9', col2: '#ffffff', bottom: 'none', botC: '#3f7fd9', shoes: '#2a2a2a', lash: true } },
  { name: 'Burka apa', grp2: 'family', c: { skin: SKIN[1], hair: 'hijab', hairC: '#2b2f3a', eyes: 'big', body: 'normal', top: 'dress', topC: '#2b2f3a', col2: '#2b2f3a', bottom: 'none', botC: '#2b2f3a', shoes: '#2a2a2a', lash: true, shawl: true, shawlC: '#2b2f3a' } },
  { name: 'Mama (blanket shawl)', grp2: 'family', c: { skin: SKIN[3], hair: 'side', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'shirt', topC: '#6c5ce7', col2: '#ffffff', bottom: 'pants', botC: '#2b2f3a', shoes: '#2a2a2a', mustache: true, shawl: true, shawlC: '#8d6e63' } },
  { name: 'Krishok (farmer)', grp2: 'work', c: { skin: SKIN[4], hair: 'short', hairC: HAIRC[0], eyes: 'round', body: 'thin', top: 'tee', topC: '#ffffff', col2: '#d9b45a', bottom: 'lungi', botC: '#58b368', shoes: '#6b4423', cap: true } },
  { name: 'Jele (fisherman)', grp2: 'work', c: { skin: SKIN[4], hair: 'bald', hairC: HAIRC[0], eyes: 'dot', body: 'thin', top: 'tee', topC: '#d65db1', col2: '#ffffff', bottom: 'lungi', botC: '#3f7fd9', shoes: '#6b4423', mustache: true } },
  { name: 'Imam shaheb', grp2: 'work', c: { skin: SKIN[2], hair: 'bald', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'kurta', topC: '#ffffff', col2: '#2fa4a0', bottom: 'pants', botC: '#ffffff', shoes: '#6b4423', beard: true, topi: true } },
  { name: 'Baul', grp2: 'work', c: { skin: SKIN[3], hair: 'long', hairC: HAIRC[1], eyes: 'round', body: 'thin', top: 'kurta', topC: '#e8873a', col2: '#f2c14e', bottom: 'lungi', botC: '#e8873a', shoes: '#6b4423', beard: true } },
  { name: 'Madam teacher (saree)', grp2: 'work', c: { skin: SKIN[1], hair: 'bun', hairC: HAIRC[0], eyes: 'round', body: 'normal', top: 'saree', topC: '#2fa4a0', col2: '#f2c14e', bottom: 'pants', botC: '#1d7571', shoes: '#2a2a2a', glasses: true, lash: true } },
  { name: 'Baby (shishu)', grp2: 'family', c: { skin: SKIN[1], hair: 'curly', hairC: HAIRC[0], eyes: 'big', body: 'kid', top: 'tee', topC: '#f2c14e', col2: '#ffffff', bottom: 'shorts', botC: '#3f7fd9', shoes: '#f2f2f2' } }
);
