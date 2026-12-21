/* ================================================================
   BACKGROUNDS  (scene backgrounds)
   ----------------------------------------------------------------
   To add a new background, copy a block below, paste it at the bottom of
   this file and change id, name and the drawing.

     { id: 'mybg', name: 'My place', draw(c, w, h, t) {
         // The stage is 1280 x 720. w and h are those numbers. t = time in seconds.
         sky(c, w, h, '#74c6ee', '#e3f5fc');            // sky gradient (top colour, bottom colour)
         c.fillStyle = '#6bb86a'; c.fillRect(0, 470, w, 250);   // ground (characters stand at y = 640)
     } },

   Helpers: sky  hills  cloudBG  skyG  stars  silTree  (js/03-draw-helpers.js)
   Add  grp: 'horror',  after name to show it in the Horror tab.
   The id is what you type in the Story writer:  SCENE name | bg=mybg
   ================================================================ */


/* ---- Basic props and backgrounds ---- */
BGS.push(
  { id: 'village', name: 'Village day', draw(c, w, h, t) {
    sky(c, w, h, '#6ec1ee', '#d6f0fb'); cloudBG(c, ((t * 9 + 200) % 1500) - 150, 110, 1); cloudBG(c, ((t * 6 + 800) % 1500) - 150, 70, .8);
    hills(c, w, 400, '#9ad08a', 28, 1); hills(c, w, 470, '#6bb86a', 22, 3);
    c.fillStyle = '#4fa35a'; c.fillRect(0, 560, w, 160); c.fillStyle = '#c9a56b'; c.beginPath(); c.moveTo(0, 650); c.quadraticCurveTo(640, 600, 1280, 660); c.lineTo(1280, 720); c.lineTo(0, 720); c.closePath(); c.fill();
  } },
  { id: 'paddy', name: 'Paddy field', draw(c, w, h, t) {
    sky(c, w, h, '#8ed0f3', '#fff3c4'); cloudBG(c, ((t * 7 + 400) % 1500) - 150, 90, 1.1); hills(c, w, 380, '#7bb86a', 16, 2);
    for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#8cc152' : '#7ab648'; c.fillRect(0, 420 + i * 34, w, 34); }
    c.fillStyle = '#c7a35f'; c.fillRect(0, 656, w, 64);
  } },
  { id: 'sunset', name: 'Sunset', draw(c, w, h) {
    sky(c, w, h, '#4a3b8f', '#ff9a62'); c.beginPath(); c.arc(640, 430, 90, 0, 7); c.fillStyle = '#ffd47a'; c.fill();
    hills(c, w, 440, '#5d3b6e', 24, 1); hills(c, w, 520, '#3b2850', 16, 2); c.fillStyle = '#2c1d3d'; c.fillRect(0, 620, w, 100);
  } },
  { id: 'night', name: 'Night', draw(c, w, h, t) {
    sky(c, w, h, '#0e1a3a', '#2c3f7a'); c.fillStyle = '#fff'; for (let i = 0; i < 40; i++) { const x = (i * 331) % w, y = (i * 173) % 330, r = 1.4 + ((i + Math.floor(t * 2)) % 3) * .6; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
    c.beginPath(); c.arc(1020, 130, 48, 0, 7); c.fillStyle = '#f7f1c7'; c.fill(); hills(c, w, 470, '#1b3a3a', 20, 1); c.fillStyle = '#16302c'; c.fillRect(0, 590, w, 130);
  } },
  { id: 'river', name: 'River', draw(c, w, h, t) {
    sky(c, w, h, '#7cc8f0', '#e5f6fb'); hills(c, w, 360, '#86c47c', 18, 1); c.fillStyle = '#3f9fd0'; c.fillRect(0, 430, w, 290);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; for (let r = 0; r < 6; r++) for (let x = -40; x < w; x += 190) { const xx = x + ((r % 2) * 90) + Math.sin(t * 1.2 + r) * 14, y = 470 + r * 42; c.beginPath(); c.moveTo(xx, y); c.quadraticCurveTo(xx + 25, y - 8, xx + 50, y); c.stroke(); }
  } },
  { id: 'street', name: 'City street', draw(c, w, h) {
    sky(c, w, h, '#8fc9ea', '#e9f4f8'); const cols = ['#d98f6f', '#c2b280', '#9fb7c9', '#e0b0a0', '#a5b8a1'];
    for (let i = 0; i < 7; i++) { const bx = i * 190 - 20, bh = 220 + (i * 67) % 140; c.fillStyle = cols[i % 5]; c.fillRect(bx, 540 - bh, 170, bh); c.fillStyle = 'rgba(255,255,255,.65)'; for (let y = 560 - bh; y < 500; y += 52) for (let x = bx + 18; x < bx + 150; x += 46) c.fillRect(x, y, 26, 30); }
    c.fillStyle = '#7d8187'; c.fillRect(0, 540, w, 180); c.fillStyle = '#b8bcc2'; c.fillRect(0, 540, w, 22); c.fillStyle = '#f5f5f5'; for (let x = 20; x < w; x += 160) c.fillRect(x, 650, 90, 9);
  } },
  { id: 'room', name: 'Living room', draw(c, w, h) {
    c.fillStyle = '#f0e1c8'; c.fillRect(0, 0, w, 560); c.fillStyle = '#c99a5b'; c.fillRect(0, 560, w, 160); c.fillStyle = '#b3844a'; for (let x = 0; x < w; x += 140) c.fillRect(x, 560, 4, 160);
    c.fillStyle = '#d9c3a0'; c.fillRect(0, 540, w, 20); c.fillStyle = '#a8d8ea'; c.fillRect(140, 110, 230, 210); c.strokeStyle = '#8a5a35'; c.lineWidth = 10; c.strokeRect(140, 110, 230, 210); c.beginPath(); c.moveTo(255, 110); c.lineTo(255, 320); c.moveTo(140, 215); c.lineTo(370, 215); c.lineWidth = 6; c.stroke();
    c.fillStyle = '#e8b4b8'; c.fillRect(870, 120, 210, 150); c.strokeStyle = '#8a5a35'; c.lineWidth = 10; c.strokeRect(870, 120, 210, 150);
  } },
  { id: 'classroom', name: 'Classroom', draw(c, w, h) {
    c.fillStyle = '#e9efe0'; c.fillRect(0, 0, w, 560); c.fillStyle = '#b9a07a'; c.fillRect(0, 560, w, 160); c.fillStyle = '#25483a'; c.fillRect(250, 80, 780, 330); c.strokeStyle = '#8a5a35'; c.lineWidth = 14; c.strokeRect(250, 80, 780, 330);
    c.fillStyle = '#8a5a35'; c.fillRect(250, 410, 780, 14); c.fillStyle = 'rgba(255,255,255,.8)'; c.font = '600 46px "Hind Siliguri",sans-serif'; c.textAlign = 'center'; c.fillText('অ আ ই ঈ', 640, 210); c.fillText('1 + 1 = 2', 640, 300); c.textAlign = 'left';
  } },
  { id: 'beach', name: "Cox's Bazar beach", draw(c, w, h, t) {
    sky(c, w, h, '#69c3f0', '#e6f6fd'); cloudBG(c, ((t * 8 + 300) % 1500) - 150, 100, 1); c.beginPath(); c.arc(1060, 120, 52, 0, 7); c.fillStyle = '#ffe58a'; c.fill();
    c.fillStyle = '#2b9fc9'; c.fillRect(0, 360, w, 150);
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; for (let k = 0; k < 4; k++) { c.beginPath(); for (let x = 0; x <= w; x += 20) { const y = 400 + k * 28 + Math.sin(x * .02 + t * 1.4 + k) * 5; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); }
    c.fillStyle = '#f0d9a0'; c.beginPath(); c.moveTo(0, 520); c.quadraticCurveTo(640, 480, 1280, 530); c.lineTo(1280, 720); c.lineTo(0, 720); c.closePath(); c.fill();
  } },
  { id: 'playground', name: 'School ground', draw(c, w, h, t) {
    sky(c, w, h, '#74c6ee', '#e3f5fc'); cloudBG(c, ((t * 7 + 700) % 1500) - 150, 90, .9); hills(c, w, 380, '#9ad08a', 16, 1);
    c.fillStyle = '#6bb86a'; c.fillRect(0, 440, w, 280); c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 5; c.strokeRect(120, 500, 1040, 190); c.beginPath(); c.moveTo(640, 500); c.lineTo(640, 690); c.stroke();
    c.fillStyle = '#d6573b'; c.fillRect(70, 300, 330, 150); c.fillStyle = '#b9442d'; c.beginPath(); c.moveTo(60, 300); c.lineTo(235, 250); c.lineTo(410, 300); c.closePath(); c.fill();
    c.fillStyle = '#ffe9a0'; for (let i = 0; i < 4; i++) c.fillRect(95 + i * 76, 330, 46, 50);
  } },
  { id: 'hospital', name: 'Hospital room', draw(c, w, h) {
    c.fillStyle = '#e8f3f1'; c.fillRect(0, 0, w, h); c.fillStyle = '#cfe3df'; c.fillRect(0, 470, w, 250); c.fillStyle = '#b5d0cb'; c.fillRect(0, 462, w, 10);
    c.fillStyle = '#fff'; c.fillRect(820, 110, 260, 210); c.strokeStyle = '#9db8b3'; c.lineWidth = 8; c.strokeRect(820, 110, 260, 210); c.beginPath(); c.moveTo(950, 110); c.lineTo(950, 320); c.moveTo(820, 215); c.lineTo(1080, 215); c.stroke();
    c.fillStyle = '#d94f4f'; c.fillRect(176, 120, 28, 84); c.fillRect(148, 148, 84, 28);
    c.fillStyle = '#dfe9e7'; c.fillRect(0, 560, w, 8);
  } },
  { id: 'kitchen', name: 'Kitchen', draw(c, w, h) {
    c.fillStyle = '#f6e7c8'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(160,120,60,.25)'; c.lineWidth = 2; for (let x = 0; x < w; x += 64) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 470); c.stroke(); } for (let y = 0; y < 470; y += 64) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
    c.fillStyle = '#8a5a35'; c.fillRect(0, 470, w, 250); c.fillStyle = '#a66d3c'; c.fillRect(0, 470, w, 26);
    c.fillStyle = '#fff'; c.fillRect(120, 90, 220, 170); c.strokeStyle = '#8a5a35'; c.lineWidth = 8; c.strokeRect(120, 90, 220, 170); c.fillStyle = '#bfe6f5'; c.fillRect(124, 94, 212, 162);
    c.fillStyle = '#c8693a'; [[760, 160], [850, 160], [940, 160]].forEach(a => { c.beginPath(); c.arc(a[0], a[1], 30, 0, Math.PI); c.fill(); c.fillRect(a[0] - 30, a[1] - 6, 60, 8); });
    c.fillStyle = '#6b4423'; c.fillRect(700, 205, 300, 10);
  } }
);

/* ---- More characters, props and backgrounds ---- */
BGS.push(
  { id: 'rain', name: 'Rainy day', draw(c, w, h, t) {
    sky(c, w, h, '#6d7f8c', '#b8c4cc'); cloudBG(c, ((t * 5 + 100) % 1500) - 150, 90, 1.3); cloudBG(c, ((t * 4 + 700) % 1500) - 150, 150, 1.1); hills(c, w, 420, '#5f8a6a', 22, 1); c.fillStyle = '#4c7a58'; c.fillRect(0, 560, w, 160); c.fillStyle = '#8a7a5c'; c.fillRect(0, 650, w, 70);
    c.strokeStyle = 'rgba(210,230,245,.7)'; c.lineWidth = 3; for (let i = 0; i < 90; i++) { const x = (i * 97 + t * 160) % (w + 100) - 50, y = (i * 53 + t * 700) % h; c.beginPath(); c.moveTo(x, y); c.lineTo(x - 10, y + 30); c.stroke(); }
  } },
  { id: 'bedroom', name: 'Bedroom', draw(c, w, h) {
    c.fillStyle = '#e8d9f0'; c.fillRect(0, 0, w, 560); c.fillStyle = '#b99b7a'; c.fillRect(0, 560, w, 160); c.fillStyle = '#d4c0e0'; c.fillRect(0, 540, w, 20);
    c.fillStyle = '#ffe9a8'; c.fillRect(900, 110, 200, 220); c.strokeStyle = '#8a5a35'; c.lineWidth = 10; c.strokeRect(900, 110, 200, 220); c.beginPath(); c.moveTo(1000, 110); c.lineTo(1000, 330); c.lineWidth = 6; c.stroke();
    c.fillStyle = '#f0a8b8'; c.fillRect(180, 120, 150, 110); c.strokeStyle = '#8a5a35'; c.lineWidth = 8; c.strokeRect(180, 120, 150, 110);
  } },
  { id: 'bazar', name: 'Bazar', draw(c, w, h) {
    sky(c, w, h, '#9fd4ee', '#f4f0d8'); const cols = ['#d94f4f', '#f2c14e', '#2fa4a0', '#e8873a', '#6c5ce7'];
    for (let i = 0; i < 4; i++) { const x = 40 + i * 310; c.fillStyle = '#c9a56b'; c.fillRect(x, 330, 260, 230); c.fillStyle = cols[i]; c.beginPath(); c.moveTo(x - 14, 340); c.lineTo(x + 274, 340); c.lineTo(x + 250, 270); c.lineTo(x + 10, 270); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,.35)'; for (let s = 0; s < 6; s++) c.fillRect(x + 10 + s * 40, 270, 20, 70);
      c.fillStyle = '#8a5a35'; c.fillRect(x + 20, 470, 220, 18); for (let k = 0; k < 6; k++) { c.fillStyle = ['#e8453c', '#ffd23f', '#58b368'][k % 3]; c.beginPath(); c.arc(x + 44 + k * 34, 456, 14, 0, 7); c.fill(); } }
    c.fillStyle = '#b09068'; c.fillRect(0, 560, w, 160); c.fillStyle = '#9a7c56'; c.fillRect(0, 560, w, 18);
  } }
);

/* ---- Horror pack ---- */
BGS.push(
  { id: 'graveyard', name: 'Graveyard', grp: 'horror', draw(c, w, h, t) {
    skyG(c, w, h, '#05070f', '#1d2a4a'); stars(c, t, 40); const g = c.createRadialGradient(1030, 120, 20, 1030, 120, 200); g.addColorStop(0, 'rgba(255,248,210,.55)'); g.addColorStop(1, 'rgba(255,248,210,0)'); c.fillStyle = g; c.fillRect(800, 0, 480, 360);
    c.beginPath(); c.arc(1030, 120, 56, 0, 7); c.fillStyle = '#fff6d2'; c.fill(); silTree(c, 160, 600, 1.2); silTree(c, 1120, 590, 1);
    c.fillStyle = '#0e1511'; c.beginPath(); c.moveTo(0, 560); c.quadraticCurveTo(320, 520, 640, 556); c.quadraticCurveTo(960, 590, 1280, 540); c.lineTo(1280, 720); c.lineTo(0, 720); c.closePath(); c.fill();
    [[260, 600], [520, 620], [760, 596], [980, 626]].forEach(a => { c.beginPath(); c.moveTo(a[0] - 26, a[1]); c.lineTo(a[0] - 26, a[1] - 50); c.arc(a[0], a[1] - 50, 26, Math.PI, 0); c.lineTo(a[0] + 26, a[1]); c.closePath(); c.fillStyle = '#272c33'; c.fill(); });
    c.fillStyle = '#0a0f0c'; c.fillRect(0, 650, w, 70);
  } },
  { id: 'hauntedhill', name: 'Haunted hill', grp: 'horror', draw(c, w, h, t) {
    skyG(c, w, h, '#1a0b1f', '#7a2530'); const g = c.createRadialGradient(640, 190, 30, 640, 190, 260); g.addColorStop(0, 'rgba(255,70,40,.5)'); g.addColorStop(1, 'rgba(255,70,40,0)'); c.fillStyle = g; c.fillRect(300, 0, 680, 460); c.beginPath(); c.arc(640, 190, 90, 0, 7); c.fillStyle = '#d23a2c'; c.fill();
    c.fillStyle = '#0a0710'; c.beginPath(); c.moveTo(0, 520); c.quadraticCurveTo(320, 470, 640, 400); c.quadraticCurveTo(960, 470, 1280, 520); c.lineTo(1280, 720); c.lineTo(0, 720); c.closePath(); c.fill();
    c.fillRect(560, 250, 160, 150); c.beginPath(); c.moveTo(540, 252); c.lineTo(640, 190); c.lineTo(740, 252); c.closePath(); c.fill(); c.fillRect(700, 170, 40, 100); c.beginPath(); c.moveTo(694, 172); c.lineTo(720, 130); c.lineTo(746, 172); c.closePath(); c.fill();
    c.fillStyle = 'rgba(255,200,80,' + (.7 + .3 * Math.abs(Math.sin(t * 7))) + ')'; [[585, 285], [655, 285], [715, 200]].forEach(a => c.fillRect(a[0], a[1], 22, 32));
    c.fillStyle = '#05030a'; for (let i = 0; i < 4; i++) { const x = (t * 60 * (i + 1) * .5 + i * 340) % 1500 - 100, y = 100 + i * 50 + Math.sin(t * 3 + i) * 22, f = Math.sin(t * 14 + i); c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 20, y - 14 - f * 8, x - 34, y - 2); c.quadraticCurveTo(x - 20, y + 4, x, y + 8); c.quadraticCurveTo(x + 20, y + 4, x + 34, y - 2); c.quadraticCurveTo(x + 20, y - 14 - f * 8, x, y); c.fill(); }
    silTree(c, 120, 640, 1.3); silTree(c, 1150, 640, 1.1);
  } },
  { id: 'darkforest', name: 'Dark forest', grp: 'horror', draw(c, w, h, t) {
    skyG(c, w, h, '#03090a', '#0f221c'); for (let i = 0; i < 9; i++) { const x = 60 + i * 150 + (i % 2) * 30, wd = 40 + (i % 3) * 14; c.fillStyle = i % 2 ? '#0a1512' : '#060d0b'; c.fillRect(x, 0, wd, 620); }
    for (let i = 0; i < 5; i++) { const x = 200 + i * 230, y = 300 + (i * 53) % 120; if (Math.sin(t * 1.2 + i * 2) > -.2) { c.fillStyle = '#ffd23f'; c.shadowColor = '#ffd23f'; c.shadowBlur = 12; c.beginPath(); c.ellipse(x, y, 7, 4, 0, 0, 7); c.ellipse(x + 26, y, 7, 4, 0, 0, 7); c.fill(); c.shadowBlur = 0; } }
    c.fillStyle = '#0a130f'; c.fillRect(0, 590, w, 130); c.fillStyle = '#0d1a14'; c.fillRect(0, 590, w, 14);
  } },
  { id: 'tantrikhut', name: 'Tantrik hut', grp: 'horror', draw(c, w, h, t) {
    c.fillStyle = '#1f130f'; c.fillRect(0, 0, w, h); const g = c.createRadialGradient(640, 540, 20, 640, 540, 560); g.addColorStop(0, 'rgba(255,120,30,' + (.55 + .08 * Math.sin(t * 9)) + ')'); g.addColorStop(1, 'rgba(255,120,30,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#2a1a14'; for (let x = 0; x < w; x += 90) c.fillRect(x, 0, 6, 560); c.fillStyle = '#120a08'; c.fillRect(0, 590, w, 130); c.fillStyle = '#0d0605'; c.fillRect(0, 590, w, 12);
    c.fillStyle = '#05070f'; c.fillRect(950, 90, 170, 200); c.fillStyle = '#fff6d2'; c.beginPath(); c.arc(1030, 170, 36, 0, 7); c.fill(); c.strokeStyle = '#3b2418'; c.lineWidth = 10; c.strokeRect(950, 90, 170, 200);
    c.fillStyle = '#3b2418'; c.fillRect(120, 250, 260, 12); c.fillRect(120, 400, 260, 12); [[170, 250], [260, 250], [340, 250]].forEach((a, i) => { c.fillStyle = '#e8dcc0'; c.beginPath(); c.arc(a[0], a[1] - 22, 22, 0, 7); c.fill(); c.fillStyle = '#120a08'; c.fillRect(a[0] - 12, a[1] - 30, 8, 10); c.fillRect(a[0] + 4, a[1] - 30, 8, 10); });
    [[160, 400], [250, 400], [330, 400]].forEach(a => { c.fillStyle = '#8a4b2a'; c.beginPath(); c.ellipse(a[0], a[1] - 22, 26, 22, 0, 0, 7); c.fill(); });
  } }
);
