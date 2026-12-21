/* ================================================================
   PROPS  (things, animals, ghosts: the "Props" and "Horror" tabs)
   ----------------------------------------------------------------
   To add a new prop, copy a block below, paste it at the bottom of this
   file and change id, name, size and the drawing.

     { id: 'myprop', name: 'My prop', w: 120, h: 120, draw(c, t) {
         // c = canvas context. (0,0) is the bottom centre, things go UP (negative y).
         // t = time in seconds, use it for small movements.
         c.beginPath(); c.arc(0, -50, 40, 0, 7); P(c, '#ffd23f');   // P = fill + black outline
     } },

   Helpers you can use: P  ell  rect  wheel  glowEye  flame  bone  (js/03-draw-helpers.js)
   Add  grp: 'horror',  after name to show it in the Horror tab.
   The id is also what you type in the Story writer:  PROP x=myprop
   ================================================================ */


/* ---- Basic props and backgrounds ---- */
PROPS.push(
  { id: 'tree', name: 'Tree', w: 190, h: 270, draw(c) {
    c.beginPath(); rr(c, -16, -120, 32, 120, 8); P(c, '#8a5a35');
    [[-40, -150, 52], [40, -150, 52], [0, -200, 60], [0, -140, 56]].forEach(a => { c.beginPath(); c.arc(a[0], a[1], a[2], 0, 7); P(c, '#4fae5c'); });
  } },
  { id: 'palm', name: 'Coconut palm', w: 220, h: 330, draw(c, t) {
    c.beginPath(); c.moveTo(-10, 0); c.quadraticCurveTo(-34, -150, 8, -290); c.lineTo(26, -286); c.quadraticCurveTo(-4, -150, 16, 0); c.closePath(); P(c, '#9a7448');
    const sw = Math.sin((t || 0) * 1.6) * .05;
    for (let i = 0; i < 7; i++) { const a = -Math.PI + i * (Math.PI / 6) + sw; c.save(); c.translate(16, -290); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(50, -34, 104, 8); c.quadraticCurveTo(50, -10, 0, 8); c.closePath(); P(c, '#3f9d52', 3.5); c.restore(); }
    [[8, -280], [26, -274]].forEach(a => { c.beginPath(); c.arc(a[0], a[1], 11, 0, 7); P(c, '#7a5a2e', 3); });
  } },
  { id: 'hut', name: 'Tin-shed house', w: 300, h: 220, draw(c) {
    c.beginPath(); c.rect(-110, -120, 220, 120); P(c, '#d9b98a');
    c.beginPath(); c.moveTo(-135, -118); c.lineTo(-90, -200); c.lineTo(90, -200); c.lineTo(135, -118); c.closePath(); P(c, '#9aa4a8');
    c.strokeStyle = 'rgba(40,40,40,.4)'; c.lineWidth = 2.5; for (let x = -100; x < 100; x += 20) { c.beginPath(); c.moveTo(x * 1.15, -118); c.lineTo(x * .8, -198); c.stroke(); }
    c.beginPath(); rr(c, -26, -86, 52, 86, 4); P(c, '#6b4423'); c.beginPath(); rr(c, 52, -90, 40, 38, 3); P(c, '#a8d8ea');
  } },
  { id: 'house', name: 'Brick house', w: 320, h: 270, draw(c) {
    c.beginPath(); c.rect(-120, -150, 240, 150); P(c, '#f0d9a8');
    c.beginPath(); c.moveTo(-145, -148); c.lineTo(0, -262); c.lineTo(145, -148); c.closePath(); P(c, '#c4553d');
    c.beginPath(); rr(c, -28, -92, 56, 92, 4); P(c, '#7b4a2a');
    [-82, 58].forEach(x => { c.beginPath(); rr(c, x, -112, 44, 44, 3); P(c, '#a8d8ea'); c.beginPath(); c.moveTo(x + 22, -112); c.lineTo(x + 22, -68); c.moveTo(x, -90); c.lineTo(x + 44, -90); c.lineWidth = 3; c.stroke(); });
  } },
  { id: 'rickshaw', name: 'Rickshaw', w: 340, h: 250, draw(c, t) {
    const spin = (t || 0) * 3;
    [[-80, -46, 46], [95, -34, 34]].forEach(w => {
      c.beginPath(); c.arc(w[0], w[1], w[2], 0, 7); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
      c.lineWidth = 2; for (let i = 0; i < 8; i++) { const a = spin + i * Math.PI / 4; c.beginPath(); c.moveTo(w[0], w[1]); c.lineTo(w[0] + Math.cos(a) * w[2], w[1] + Math.sin(a) * w[2]); c.stroke(); }
    });
    c.beginPath(); c.moveTo(-80, -46); c.lineTo(20, -78); c.lineTo(95, -34); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
    c.beginPath(); rr(c, -120, -128, 120, 52, 10); P(c, '#d94f4f');
    c.beginPath(); c.moveTo(-120, -128); c.quadraticCurveTo(-60, -240, 4, -128); c.closePath(); P(c, '#f2c14e');
    c.strokeStyle = '#2fa4a0'; c.lineWidth = 6; c.beginPath(); c.moveTo(-104, -136); c.quadraticCurveTo(-60, -216, -12, -136); c.stroke();
    c.beginPath(); rr(c, 14, -82, 74, 14, 5); P(c, '#58b368'); c.beginPath(); c.moveTo(70, -150); c.lineTo(110, -140); c.lineTo(100, -60); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'boat', name: 'Nouka (boat)', w: 340, h: 170, draw(c, t) {
    const b = Math.sin((t || 0) * 2) * 3; c.save(); c.translate(0, b);
    c.beginPath(); c.moveTo(-160, -58); c.quadraticCurveTo(-110, 0, 0, 0); c.quadraticCurveTo(110, 0, 160, -58); c.quadraticCurveTo(0, -36, -160, -58); c.closePath(); P(c, '#8a5a35');
    c.beginPath(); c.moveTo(-70, -48); c.quadraticCurveTo(0, -164, 70, -48); c.closePath(); P(c, '#e8d4a0');
    c.strokeStyle = INK; c.lineWidth = 2.5; for (let x = -50; x <= 50; x += 20) { c.beginPath(); c.moveTo(x, -56); c.lineTo(x * .8, -108 + Math.abs(x) * .3); c.stroke(); }
    c.restore();
  } },
  { id: 'sun', name: 'Sun', w: 150, h: 150, draw(c, t) {
    c.save(); c.translate(0, -75); c.rotate((t || 0) * .3); c.strokeStyle = '#f2a516'; c.lineWidth = 7; c.lineCap = 'round';
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.beginPath(); c.moveTo(48, 0); c.lineTo(70, 0); c.stroke(); } c.restore();
    c.beginPath(); c.arc(0, -75, 40, 0, 7); P(c, '#ffd23f');
  } },
  { id: 'cloud', name: 'Cloud', w: 220, h: 110, draw(c) {
    c.beginPath(); c.arc(-50, -42, 34, Math.PI * .5, Math.PI * 1.5); c.arc(-8, -66, 40, Math.PI, Math.PI * 1.85); c.arc(44, -48, 32, Math.PI * 1.3, Math.PI * 2.5); c.closePath(); P(c, '#ffffff');
  } },
  { id: 'table', name: 'Table', w: 240, h: 130, draw(c) {
    c.beginPath(); rr(c, -112, -16, 18, 16, 3); P(c, '#8a5a35', 3); c.beginPath(); c.rect(-100, -88, 18, 88); P(c, '#8a5a35'); c.beginPath(); c.rect(82, -88, 18, 88); P(c, '#8a5a35');
    c.beginPath(); rr(c, -120, -104, 240, 22, 6); P(c, '#b57b46');
  } },
  { id: 'chair', name: 'Chair', w: 110, h: 150, draw(c) {
    c.beginPath(); c.rect(-34, -70, 12, 70); P(c, '#8a5a35'); c.beginPath(); c.rect(24, -70, 12, 70); P(c, '#8a5a35');
    c.beginPath(); rr(c, -40, -150, 80, 22, 5); c.moveTo(-34, -128); P(c, '#b57b46'); c.beginPath(); rr(c, -44, -84, 88, 18, 5); P(c, '#b57b46');
    c.beginPath(); c.rect(-34, -128, 10, 46); P(c, '#8a5a35', 3); c.beginPath(); c.rect(26, -128, 10, 46); P(c, '#8a5a35', 3);
  } },
  { id: 'ball', name: 'Ball', w: 70, h: 70, draw(c) { c.beginPath(); c.arc(0, -35, 30, 0, 7); P(c, '#e8453c'); c.beginPath(); c.arc(0, -35, 30, -.6, .6); c.moveTo(-30, -35); c.quadraticCurveTo(0, -20, 30, -35); c.lineWidth = 3; c.stroke(); } },
  { id: 'tea', name: 'Cup of tea', w: 90, h: 100, draw(c, t) {
    c.beginPath(); c.moveTo(-28, -54); c.lineTo(28, -54); c.quadraticCurveTo(26, -4, 0, -4); c.quadraticCurveTo(-26, -4, -28, -54); c.closePath(); P(c, '#ffffff');
    c.beginPath(); c.arc(30, -36, 12, -1.5, 1.5); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.ellipse(0, -54, 28, 7, 0, 0, 7); P(c, '#a6642d', 3);
    c.strokeStyle = 'rgba(120,120,120,.55)'; c.lineWidth = 4; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(i * 12, -66); c.quadraticCurveTo(i * 12 + Math.sin((t || 0) * 3 + i) * 8, -80, i * 12, -94); c.stroke(); }
  } },
  { id: 'mango', name: 'Mango', w: 80, h: 90, draw(c) {
    c.beginPath(); c.moveTo(0, -78); c.quadraticCurveTo(48, -66, 34, -24); c.quadraticCurveTo(14, 2, -12, -6); c.quadraticCurveTo(-42, -26, -22, -60); c.quadraticCurveTo(-12, -76, 0, -78); c.closePath(); P(c, '#f6b21b');
    c.beginPath(); c.ellipse(4, -80, 14, 7, -.5, 0, 7); P(c, '#3f9d52', 3);
  } },
  { id: 'bat', name: 'Cricket bat', w: 60, h: 170, draw(c) {
    c.beginPath(); rr(c, -7, -170, 14, 64, 5); P(c, '#6b4423'); c.beginPath(); c.moveTo(-18, -106); c.lineTo(18, -106); c.lineTo(20, -6); c.quadraticCurveTo(0, 2, -20, -6); c.closePath(); P(c, '#e8c78a');
  } },
  { id: 'flower', name: 'Flower', w: 80, h: 120, draw(c) {
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-8, -50, 0, -90); c.lineWidth = 6; c.strokeStyle = '#3f9d52'; c.stroke();
    for (let i = 0; i < 6; i++) { c.save(); c.translate(0, -96); c.rotate(i * Math.PI / 3); c.beginPath(); c.ellipse(0, -16, 9, 16, 0, 0, 7); P(c, '#f06292', 3); c.restore(); }
    c.beginPath(); c.arc(0, -96, 9, 0, 7); P(c, '#ffd23f', 3);
  } },
  { id: 'heart', name: 'Heart', w: 90, h: 85, draw(c) { c.beginPath(); c.moveTo(0, -10); c.bezierCurveTo(-60, -52, -34, -92, 0, -62); c.bezierCurveTo(34, -92, 60, -52, 0, -10); P(c, '#ef476f'); } },
  { id: 'star', name: 'Star', w: 90, h: 90, draw(c) { c.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 17 : 40, a = -Math.PI / 2 + i * Math.PI / 5; c.lineTo(Math.cos(a) * r, -45 + Math.sin(a) * r); } c.closePath(); P(c, '#ffd23f'); } },
  { id: 'phone', name: 'Mobile phone', w: 70, h: 130, draw(c) { c.beginPath(); rr(c, -28, -124, 56, 120, 9); P(c, '#2b2f3a'); c.beginPath(); rr(c, -22, -112, 44, 92, 3); P(c, '#8ecae6', 2.5); } },
  { id: 'book', name: 'Book', w: 100, h: 72, draw(c) { c.beginPath(); rr(c, -44, -64, 88, 62, 5); P(c, '#3f7fd9'); c.beginPath(); c.rect(-36, -56, 72, 12); P(c, '#fff', 2.5); } },
  { id: 'board', name: 'Sign board', w: 240, h: 200, draw(c) {
    c.beginPath(); c.rect(-8, -80, 16, 80); P(c, '#8a5a35'); c.beginPath(); rr(c, -108, -196, 216, 120, 10); P(c, '#f7f3e3');
  } },
  { id: 'kolshi', name: 'Clay pot (kolshi)', w: 90, h: 106, draw(c) {
    c.beginPath(); c.moveTo(-14, -92); c.quadraticCurveTo(-46, -70, -40, -36); c.quadraticCurveTo(-34, -4, 0, -4); c.quadraticCurveTo(34, -4, 40, -36); c.quadraticCurveTo(46, -70, 14, -92); c.closePath(); P(c, '#c8693a');
    c.beginPath(); rr(c, -19, -104, 38, 15, 5); P(c, '#b2552b'); c.beginPath(); c.moveTo(-37, -56); c.quadraticCurveTo(0, -46, 37, -56); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'ilish', name: 'Ilish fish', w: 180, h: 80, draw(c) {
    c.beginPath(); c.moveTo(-76, -34); c.quadraticCurveTo(-10, -88, 58, -36); c.quadraticCurveTo(-10, -2, -76, -34); c.closePath(); P(c, '#d4dce6');
    c.beginPath(); c.moveTo(56, -36); c.lineTo(92, -62); c.lineTo(84, -36); c.lineTo(92, -10); c.closePath(); P(c, '#aeb9c7');
    c.beginPath(); c.moveTo(-50, -58); c.quadraticCurveTo(-30, -72, -6, -64); c.lineWidth = 3; c.strokeStyle = '#8c99ab'; c.stroke();
    c.beginPath(); c.arc(-54, -40, 6, 0, 7); P(c, '#fff', 2.5); c.beginPath(); c.arc(-53, -40, 2.4, 0, 7); c.fillStyle = INK; c.fill();
    c.beginPath(); c.moveTo(-40, -52); c.quadraticCurveTo(-34, -36, -40, -20); c.lineWidth = 3; c.strokeStyle = '#8c99ab'; c.stroke();
  } },
  { id: 'balloon', name: 'Balloon', w: 90, h: 190, draw(c, t) {
    const sw = Math.sin((t || 0) * 1.7) * 7;
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sw, -40, sw * .6, -76); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.ellipse(sw * .6, -128, 38, 50, 0, 0, 7); P(c, '#ef476f');
    c.beginPath(); c.moveTo(sw * .6 - 7, -76); c.lineTo(sw * .6 + 7, -76); c.lineTo(sw * .6, -84); c.closePath(); P(c, '#ef476f', 3);
    c.beginPath(); c.ellipse(sw * .6 - 14, -144, 7, 13, .5, 0, 7); c.fillStyle = 'rgba(255,255,255,.55)'; c.fill();
  } },
  { id: 'gift', name: 'Gift box', w: 110, h: 110, draw(c) {
    c.beginPath(); rr(c, -46, -66, 92, 64, 5); P(c, '#6c5ce7'); c.beginPath(); c.rect(-52, -82, 104, 22); P(c, '#8579f0');
    c.beginPath(); c.rect(-8, -82, 16, 80); P(c, '#ffd23f', 3);
    c.beginPath(); c.ellipse(-16, -94, 16, 11, -.4, 0, 7); P(c, '#ffd23f', 3); c.beginPath(); c.ellipse(16, -94, 16, 11, .4, 0, 7); P(c, '#ffd23f', 3);
  } },
  { id: 'laptop', name: 'Laptop', w: 150, h: 100, draw(c) {
    c.beginPath(); rr(c, -52, -94, 104, 66, 5); P(c, '#2b2f3a'); c.beginPath(); rr(c, -45, -87, 90, 52, 2); P(c, '#8ecae6', 2.5);
    c.beginPath(); c.moveTo(-70, -28); c.lineTo(70, -28); c.lineTo(62, -8); c.lineTo(-62, -8); c.closePath(); P(c, '#bfc6d1');
  } },
  { id: 'cycle', name: 'Bicycle', w: 190, h: 120, draw(c) {
    wheel(c, -60, -36, 36, 0); wheel(c, 60, -36, 36, 0);
    c.lineWidth = 7; c.strokeStyle = INK; c.lineCap = 'round'; c.beginPath(); c.moveTo(-60, -36); c.lineTo(-14, -76); c.lineTo(36, -76); c.lineTo(60, -36); c.moveTo(-14, -76); c.lineTo(8, -36); c.lineTo(-60, -36); c.moveTo(36, -76); c.lineTo(30, -100); c.lineTo(48, -100); c.stroke();
    c.strokeStyle = '#e8453c'; c.lineWidth = 4; c.beginPath(); c.moveTo(-60, -36); c.lineTo(-14, -76); c.lineTo(36, -76); c.lineTo(60, -36); c.stroke(); c.lineCap = 'butt';
    c.beginPath(); rr(c, -26, -88, 26, 9, 4); P(c, '#2b2f3a', 3);
  } },
  { id: 'lamppost', name: 'Street lamp', w: 90, h: 290, draw(c, t) {
    c.beginPath(); rr(c, -7, -270, 14, 270, 4); P(c, '#4b5563'); c.beginPath(); rr(c, -16, -12, 32, 12, 3); P(c, '#4b5563');
    c.save(); c.shadowColor = 'rgba(255,225,120,.9)'; c.shadowBlur = 26 + Math.sin((t || 0) * 5) * 4; c.beginPath(); c.moveTo(-26, -270); c.lineTo(26, -270); c.lineTo(18, -306 + 28); c.lineTo(-18, -306 + 28); c.closePath(); c.fillStyle = '#ffe9a0'; c.fill(); c.restore();
    c.beginPath(); c.moveTo(-30, -272); c.lineTo(30, -272); c.lineTo(0, -296); c.closePath(); P(c, '#4b5563', 3);
  } },
  { id: 'bench', name: 'Park bench', w: 220, h: 110, draw(c) {
    c.beginPath(); rr(c, -100, -100, 200, 18, 4); P(c, '#a66d3c'); c.beginPath(); rr(c, -100, -76, 200, 18, 4); P(c, '#b87d49'); c.beginPath(); rr(c, -100, -52, 200, 16, 4); P(c, '#a66d3c');
    c.beginPath(); rr(c, -88, -36, 14, 36, 3); P(c, '#4b5563'); c.beginPath(); rr(c, 74, -36, 14, 36, 3); P(c, '#4b5563');
  } },
  { id: 'stumps', name: 'Cricket stumps', w: 90, h: 150, draw(c) {
    [-22, 0, 22].forEach(x => { c.beginPath(); rr(c, x - 4, -140, 8, 140, 3); P(c, '#e8c78a', 3); });
    c.beginPath(); rr(c, -27, -148, 24, 8, 3); P(c, '#d9a95b', 2.5); c.beginPath(); rr(c, 3, -148, 24, 8, 3); P(c, '#d9a95b', 2.5);
  } },
  { id: 'trophy', name: 'Trophy', w: 100, h: 130, draw(c) {
    c.beginPath(); c.moveTo(-34, -124); c.lineTo(34, -124); c.quadraticCurveTo(32, -62, 0, -52); c.quadraticCurveTo(-32, -62, -34, -124); c.closePath(); P(c, '#ffc926');
    c.beginPath(); c.arc(-34, -100, 17, Math.PI * .5, Math.PI * 1.5); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.arc(34, -100, 17, -Math.PI * .5, Math.PI * .5); c.stroke();
    c.beginPath(); c.rect(-7, -54, 14, 28); P(c, '#e0a912', 3); c.beginPath(); rr(c, -30, -28, 60, 24, 4); P(c, '#8a5a35');
  } },
  { id: 'taka', name: 'Taka note', w: 150, h: 80, draw(c) {
    c.beginPath(); rr(c, -68, -70, 136, 62, 5); P(c, '#8fd18a'); c.beginPath(); c.arc(0, -39, 20, 0, 7); P(c, '#c9efc4', 2.5);
    c.fillStyle = INK; c.font = '700 26px "Hind Siliguri",sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('৳', 0, -38); c.fillStyle = INK; c.font = '700 14px Inter,sans-serif'; c.fillText('100', -46, -56); c.fillText('100', 46, -22);
  } },
  { id: 'wallclock', name: 'Wall clock', w: 110, h: 110, draw(c, t) {
    c.beginPath(); c.arc(0, -55, 50, 0, 7); P(c, '#fff', 5);
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(Math.sin(a) * 41, -55 - Math.cos(a) * 41); c.lineTo(Math.sin(a) * 46, -55 - Math.cos(a) * 46); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
    const m = (t || 0) * .6, h2 = m / 12; c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -55); c.lineTo(Math.sin(h2) * 22, -55 - Math.cos(h2) * 22); c.stroke(); c.lineWidth = 3; c.beginPath(); c.moveTo(0, -55); c.lineTo(Math.sin(m) * 34, -55 - Math.cos(m) * 34); c.stroke(); c.lineCap = 'butt';
  } }
);

/* ---- More characters, props and backgrounds ---- */
PROPS.push(
  { id: 'bus', name: 'Bus', w: 440, h: 230, draw(c, t) {
    rect(c, -210, -178, 420, 140, '#f2c14e', 16); rect(c, -210, -86, 420, 26, '#d94f4f', 4); rect(c, -210, -60, 420, 22, '#2fa4a0', 4);
    for (let i = 0; i < 5; i++) rect(c, -190 + i * 66, -158, 54, 52, '#a8d8ea', 6, 3);
    rect(c, 130, -158, 64, 70, '#a8d8ea', 6, 3); ell(c, 206, -52, 7, 9, '#fff6c2', 3); wheel(c, -118, -34, 34, (t || 0) * 5); wheel(c, 122, -34, 34, (t || 0) * 5);
  } },
  { id: 'cow', name: 'Cow', w: 320, h: 220, draw(c, t) {
    const tw = Math.sin((t || 0) * 3) * 8;
    [-70, -40, 50, 80].forEach(x => rect(c, x - 9, -80, 18, 80, '#f5f1e6', 5)); rect(c, -75, -50, 26, 14, '#2a1d17', 3); rect(c, 45, -50, 26, 14, '#2a1d17', 3);
    ell(c, 0, -118, 108, 58, '#f5f1e6'); ell(c, -34, -134, 30, 22, '#8a5a35', 3); ell(c, 48, -110, 26, 20, '#8a5a35', 3);
    c.beginPath(); c.moveTo(-104, -128); c.quadraticCurveTo(-140 + tw, -96, -128 + tw, -50); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
    ell(c, 122, -156, 40, 34, '#f5f1e6'); ell(c, 148, -142, 24, 18, '#f0b8b8', 3); c.beginPath(); c.moveTo(110, -186); c.lineTo(100, -214); c.lineTo(126, -190); c.closePath(); P(c, '#fff', 3);
    ell(c, 128, -164, 5, 6, INK, 2); ell(c, 96, -150, 14, 8, '#f5f1e6', 3, .6);
  } },
  { id: 'dog', name: 'Dog', w: 200, h: 130, draw(c, t) {
    const w = Math.sin((t || 0) * 12) * .35; [-44, -22, 34, 56].forEach(x => rect(c, x - 7, -42, 14, 42, '#c88b4a', 4));
    ell(c, 0, -66, 66, 34, '#c88b4a'); c.save(); c.translate(-62, -82); c.rotate(-.7 + w); c.beginPath(); c.ellipse(-4, -22, 10, 26, 0, 0, 7); P(c, '#c88b4a'); c.restore();
    ell(c, 72, -98, 32, 28, '#c88b4a'); ell(c, 96, -90, 18, 13, '#f0d9b5', 3); ell(c, 108, -94, 5, 4, INK, 2); ell(c, 78, -108, 5, 6, INK, 2); c.beginPath(); c.moveTo(56, -118); c.lineTo(50, -86); c.lineTo(72, -108); c.closePath(); P(c, '#8a5a35', 3);
  } },
  { id: 'cat', name: 'Cat', w: 150, h: 140, draw(c, t) {
    c.beginPath(); c.moveTo(-40, -8); c.quadraticCurveTo(-90 + Math.sin((t || 0) * 2) * 10, -30, -62, -76); c.lineWidth = 12; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#e8873a'; c.stroke();
    ell(c, 0, -46, 44, 44, '#e8873a'); ell(c, 8, -108, 30, 28, '#e8873a');
    [[-18, -128, -26, -156, -4, -134], [30, -130, 40, -158, 14, -134]].forEach(a => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.lineTo(a[4], a[5]); c.closePath(); P(c, '#e8873a', 3.5); });
    ell(c, 0, -110, 4, 6, INK, 2); ell(c, 18, -110, 4, 6, INK, 2); ell(c, 9, -98, 4, 3, '#e85a7a', 2); c.lineWidth = 2; c.strokeStyle = INK; [[-4, -96, -24, -100], [-4, -92, -24, -90], [22, -96, 42, -100], [22, -92, 42, -90]].forEach(a => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.stroke(); });
  } },
  { id: 'crow', name: 'Crow', w: 130, h: 120, draw(c, t) {
    rect(c, -12, -34, 5, 34, '#6b4423', 2, 3); rect(c, 8, -34, 5, 34, '#6b4423', 2, 3); ell(c, 0, -60, 40, 26, '#1d1f24'); ell(c, 38, -84, 20, 18, '#1d1f24');
    c.beginPath(); c.moveTo(54, -88); c.lineTo(82, -80); c.lineTo(54, -76); c.closePath(); P(c, '#f2a516', 3); ell(c, 44, -90, 3.5, 4, '#fff', 1.5);
    c.save(); c.translate(-8, -68); c.rotate(-.6 + Math.sin((t || 0) * 9) * .5); c.beginPath(); c.ellipse(-26, 0, 34, 12, 0, 0, 7); P(c, '#2c3038', 3.5); c.restore();
  } },
  { id: 'kite', name: 'Kite', w: 140, h: 200, draw(c, t) {
    c.save(); c.translate(0, -120); c.rotate(Math.sin((t || 0) * 2) * .12); c.beginPath(); c.moveTo(0, -60); c.lineTo(42, -8); c.lineTo(0, 48); c.lineTo(-42, -8); c.closePath(); P(c, '#ef476f');
    c.beginPath(); c.moveTo(0, -60); c.lineTo(0, 48); c.moveTo(-42, -8); c.lineTo(42, -8); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(0, -60); c.lineTo(42, -8); c.lineTo(0, -8); c.closePath(); c.fillStyle = '#ffd23f'; c.fill();
    c.beginPath(); c.moveTo(0, 48); c.quadraticCurveTo(-24, 80, 6, 110); c.lineWidth = 4; c.strokeStyle = '#5b3b8c'; c.stroke(); c.restore();
  } },
  { id: 'football', name: 'Football', w: 80, h: 80, draw(c, t) {
    c.save(); c.translate(0, -38); c.rotate((t || 0) * 3); c.beginPath(); c.arc(0, 0, 36, 0, 7); P(c, '#ffffff'); c.beginPath(); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; c.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); } c.closePath(); c.fillStyle = INK; c.fill();
    for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5 - Math.PI / 2; c.beginPath(); c.moveTo(Math.cos(a) * 14, Math.sin(a) * 14); c.lineTo(Math.cos(a) * 34, Math.sin(a) * 34); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); } c.restore();
  } },
  { id: 'bag', name: 'School bag', w: 110, h: 130, draw(c) {
    rect(c, -44, -122, 88, 118, '#3f7fd9', 18); rect(c, -32, -50, 64, 38, '#2f62ad', 8, 3); rect(c, -28, -124, 56, 14, '#2f62ad', 6, 3); c.beginPath(); c.arc(0, -134, 18, Math.PI, 0); c.lineWidth = 6; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'tubewell', name: 'Tubewell', w: 130, h: 220, draw(c, t) {
    rect(c, -42, -26, 84, 26, '#9aa4a8', 4); rect(c, -12, -150, 24, 124, '#5f6b70', 4); rect(c, -24, -180, 48, 38, '#5f6b70', 8);
    c.save(); c.translate(0, -168); c.rotate(-.5 + Math.abs(Math.sin((t || 0) * 3)) * .4); rect(c, -8, -90, 16, 92, '#8a5a35', 6); c.restore(); rect(c, 14, -96, 58, 14, '#5f6b70', 5);
  } },
  { id: 'bed', name: 'Bed', w: 300, h: 150, draw(c) {
    rect(c, -140, -50, 280, 50, '#8a5a35', 6); rect(c, -140, -130, 24, 130, '#8a5a35', 6); rect(c, -140, -96, 280, 54, '#f2f2f2', 10); rect(c, -112, -116, 70, 34, '#fff7d6', 14, 3); rect(c, -30, -102, 170, 40, '#3f9fd0', 10);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 3; for (let x = -10; x < 130; x += 30) { c.beginPath(); c.moveTo(x, -100); c.lineTo(x, -64); c.stroke(); }
  } },
  { id: 'tv', name: 'Television', w: 220, h: 190, draw(c, t) {
    rect(c, -90, -14, 180, 14, '#4a4f58', 4); rect(c, -100, -160, 200, 148, '#2b2f3a', 12); rect(c, -86, -146, 172, 118, '#111', 6, 3);
    const cols = ['#ffd23f', '#2fd0a0', '#3f7fd9', '#ef476f']; for (let i = 0; i < 4; i++) { c.fillStyle = cols[(i + Math.floor((t || 0) * 2)) % 4]; c.fillRect(-82 + i * 42, -142, 40, 110); }
  } },
  { id: 'fan', name: 'Ceiling fan', w: 240, h: 60, draw(c, t) {
    rect(c, -5, -60, 10, 40, '#888', 3, 3); ell(c, 0, -18, 16, 10, '#d9d9d9', 3.5);
    for (let i = 0; i < 3; i++) { c.save(); c.translate(0, -18); c.rotate((t || 0) * 14 + i * Math.PI * 2 / 3); c.beginPath(); c.ellipse(60, 0, 54, 9, 0, 0, 7); P(c, '#e8d4a0', 3.5); c.restore(); }
  } },
  { id: 'lantern', name: 'Lantern', w: 80, h: 140, draw(c, t) {
    rect(c, -28, -12, 56, 12, '#4a4f58', 4); rect(c, -24, -100, 48, 90, 'rgba(255,240,170,.55)', 10); ell(c, 0, -44, 9 + Math.sin((t || 0) * 9) * 1.5, 16, '#ffb703', 3); rect(c, -28, -112, 56, 12, '#4a4f58', 4); c.beginPath(); c.arc(0, -120, 16, Math.PI, 0); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'torch', name: 'Torch (hand light)', w: 70, h: 90, draw(c, t) {
    c.save(); c.globalAlpha = .22; c.beginPath(); c.moveTo(6, -62); c.lineTo(170, -120); c.lineTo(170, 10); c.closePath(); c.fillStyle = '#fff3a0'; c.fill(); c.restore();
    rect(c, -9, -50, 18, 50, '#3d4450', 4); rect(c, -14, -70, 28, 22, '#2b3038', 5); ell(c, 4, -64, 8, 9, '#fff3a0', 2);
  } },
  { id: 'lathi', name: 'Lathi (stick)', w: 40, h: 240, draw(c) {
    c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -220); c.lineWidth = 11; c.lineCap = 'round'; c.strokeStyle = INK; c.stroke(); c.lineWidth = 7; c.strokeStyle = '#a56a3a'; c.stroke();
    rect(c, -7, -90, 14, 6, '#6e4322', 2); rect(c, -7, -160, 14, 6, '#6e4322', 2);
  } },
  { id: 'umbrella', name: 'Umbrella', w: 200, h: 200, draw(c) {
    c.beginPath(); c.moveTo(-92, -100); c.quadraticCurveTo(0, -250, 92, -100); c.quadraticCurveTo(62, -116, 46, -100); c.quadraticCurveTo(20, -116, 0, -100); c.quadraticCurveTo(-20, -116, -46, -100); c.quadraticCurveTo(-62, -116, -92, -100); c.closePath(); P(c, '#ef476f');
    c.beginPath(); c.moveTo(0, -100); c.lineTo(0, -12); c.quadraticCurveTo(0, 2, -16, 0); c.lineWidth = 7; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'mangotree', name: 'Mango tree', w: 240, h: 320, draw(c, t) {
    rect(c, -20, -150, 40, 150, '#8a5a35', 10);
    [[-54, -190, 62], [58, -190, 62], [0, -250, 72], [0, -180, 66], [-80, -150, 44], [82, -150, 44]].forEach(a => { c.beginPath(); c.arc(a[0], a[1], a[2], 0, 7); P(c, '#3f9d52'); });
    [[-50, -150], [40, -176], [74, -140], [-16, -214], [8, -130]].forEach((a, i) => { c.save(); c.translate(a[0], a[1] + Math.sin((t || 0) * 2 + i) * 1.5); c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(22, 0, 16, 26); c.quadraticCurveTo(0, 38, -14, 22); c.quadraticCurveTo(-20, 4, 0, -4); c.closePath(); P(c, '#f6b21b', 3); c.restore(); });
  } },
  { id: 'fence', name: 'Bamboo fence', w: 300, h: 110, draw(c) {
    for (let x = -130; x <= 130; x += 26) rect(c, x - 7, -104, 14, 104, '#c9a56b', 4, 3.5); rect(c, -150, -80, 300, 12, '#a98a52', 4, 3.5); rect(c, -150, -36, 300, 12, '#a98a52', 4, 3.5);
  } },
  { id: 'banana', name: 'Banana tree', w: 200, h: 260, draw(c, t) {
    rect(c, -12, -150, 24, 150, '#7aa35a', 10);
    for (let i = 0; i < 5; i++) { c.save(); c.translate(0, -150); c.rotate(-1.9 + i * .5 + Math.sin((t || 0) * 1.5 + i) * .04); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(46, -30, 100, 2); c.quadraticCurveTo(50, 12, 0, 6); c.closePath(); P(c, '#4fae5c', 3.5); c.restore(); }
    c.beginPath(); c.arc(8, -140, 8, 0, 7); P(c, '#f2c14e', 3);
  } }
);

/* ---- Horror pack ---- */
PROPS.push(
  { id: 'ghost', name: 'Bhoot (ghost)', grp: 'horror', w: 190, h: 270, draw(c, t) {
    const b = Math.sin((t || 0) * 2) * 8, sw = Math.sin((t || 0) * 3) * 10; c.save(); c.translate(0, -34 + b); c.globalAlpha *= .9;
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 50, -120); c.quadraticCurveTo(s * 100, -140, s * 118, -90 + sw * s); c.strokeStyle = INK; c.lineWidth = 24; c.stroke(); c.strokeStyle = '#f4f6fb'; c.lineWidth = 17; c.stroke(); });
    c.beginPath(); c.moveTo(-62, 0); c.bezierCurveTo(-74, -120, -62, -214, 0, -214); c.bezierCurveTo(62, -214, 74, -120, 62, 0);
    for (let i = 0; i < 4; i++) { const x = 62 - i * 31; c.quadraticCurveTo(x - 15, 24 + Math.sin((t || 0) * 4 + i) * 9, x - 31, 0); } c.closePath(); P(c, '#f4f6fb');
    ell(c, -23, -150, 11, 19, '#10101a', 2); ell(c, 23, -150, 11, 19, '#10101a', 2); ell(c, 0, -104, 13, 22, '#10101a', 2); c.restore();
  } },
  { id: 'jinn', name: 'Jinn', grp: 'horror', w: 280, h: 400, draw(c, t) {
    const T = t || 0; c.save(); c.globalAlpha *= .94;
    for (let i = 0; i < 6; i++) { const y = -i * 52 - 20, rx = 80 - i * 6 + Math.sin(T * 3 + i) * 5, x = Math.sin(T * 2 + i * .8) * 14; c.beginPath(); c.ellipse(x, y, rx, 40, 0, 0, 7); c.fillStyle = i % 2 ? '#2a1844' : '#38215a'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }
    ell(c, 0, -310, 62, 66, '#38215a', 4);
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 34, -362); c.quadraticCurveTo(s * 78, -400, s * 88, -440); c.quadraticCurveTo(s * 52, -408, s * 18, -368); c.closePath(); P(c, '#d9d2c3', 3.5); });
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 70, -230); c.quadraticCurveTo(s * 140, -200, s * 130 + Math.sin(T * 3) * 10, -120); c.strokeStyle = INK; c.lineWidth = 46; c.stroke(); c.strokeStyle = '#38215a'; c.lineWidth = 38; c.stroke(); for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(s * 130 + k * s * 10 - s * 10, -124); c.lineTo(s * 142 + k * s * 10 - s * 10, -92); c.strokeStyle = '#d9d2c3'; c.lineWidth = 7; c.stroke(); } });
    glowEye(c, -24, -318, 13, '#ff9a00'); glowEye(c, 24, -318, 13, '#ff9a00');
    c.beginPath(); c.moveTo(-34, -280); for (let i = 0; i <= 8; i++) c.lineTo(-34 + i * 8.5, -280 + (i % 2 ? 0 : 16)); c.lineTo(34, -276); c.closePath(); c.fillStyle = '#f4efe0'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.restore();
  } },
  { id: 'petni', name: 'Petni', grp: 'horror', w: 170, h: 320, draw(c, t) {
    const T = t || 0, b = Math.sin(T * 1.8) * 9; c.save(); c.translate(0, -26 + b);
    rect(c, -44, -300, 88, 250, '#0d0d12', 36, 3.5);
    c.beginPath(); c.moveTo(-36, -226); c.lineTo(36, -226); c.lineTo(66, -10); for (let i = 0; i < 4; i++) { const x = 66 - i * 33; c.quadraticCurveTo(x - 16, 16 + Math.sin(T * 4 + i) * 8, x - 33, -10); } c.lineTo(-36, -226); c.closePath(); P(c, '#f3f1ea');
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 34, -214); c.quadraticCurveTo(s * 70, -170 + Math.sin(T * 2) * 8, s * 62, -118); c.strokeStyle = INK; c.lineWidth = 17; c.stroke(); c.strokeStyle = '#d9d6cc'; c.lineWidth = 10; c.stroke(); });
    ell(c, 0, -262, 32, 36, '#d8d5cc', 3.5); c.beginPath(); c.ellipse(0, -276, 36, 28, 0, Math.PI, 0); c.lineTo(36, -250); c.lineTo(-36, -250); c.closePath(); c.fillStyle = '#0d0d12'; c.fill();
    glowEye(c, -12, -254, 6, '#ff3b30'); glowEye(c, 12, -254, 6, '#ff3b30'); c.beginPath(); c.moveTo(-9, -236); c.quadraticCurveTo(0, -230, 9, -236); c.lineWidth = 3; c.strokeStyle = '#5a0a0a'; c.stroke(); c.restore();
  } },
  { id: 'skeleton', name: 'Skeleton', grp: 'horror', w: 150, h: 260, draw(c, t) {
    const s = Math.sin((t || 0) * 5) * .25; bone(c, 0, -120, -22, -10, 9); bone(c, 0, -120, 22, -10, 9); bone(c, -22, -10, -38, -4, 8); bone(c, 22, -10, 38, -4, 8);
    bone(c, 0, -230, 0, -120, 11); for (let i = 0; i < 4; i++) bone(c, -30 + i * 2, -208 + i * 20, 30 - i * 2, -208 + i * 20, 7);
    bone(c, -30, -214, -62, -150 + s * 40, 8); bone(c, -62, -150 + s * 40, -70, -96, 8); bone(c, 30, -214, 62, -150 - s * 40, 8); bone(c, 62, -150 - s * 40, 70, -96, 8);
    ell(c, 0, -256, 30, 28, '#f1ead8', 4); rect(c, -17, -236, 34, 16, '#f1ead8', 4, 3.5); ell(c, -11, -258, 8, 10, INK, 1); ell(c, 11, -258, 8, 10, INK, 1); c.beginPath(); c.moveTo(0, -248); c.lineTo(-3, -240); c.lineTo(3, -240); c.closePath(); c.fillStyle = INK; c.fill();
  } },
  { id: 'nightbat', name: 'Bat', grp: 'horror', w: 130, h: 80, draw(c, t) {
    const f = Math.sin((t || 0) * 12); c.save(); c.translate(0, -40 + Math.sin((t || 0) * 3) * 6);
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 8, -4); c.quadraticCurveTo(s * 50, -34 - f * 22, s * 64, -6 - f * 26); c.quadraticCurveTo(s * 48, 4 - f * 6, s * 38, 12); c.quadraticCurveTo(s * 26, 2, s * 14, 14); c.closePath(); P(c, '#26202e', 3.5); });
    ell(c, 0, 0, 14, 20, '#3a3040', 3.5); [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 5, -18); c.lineTo(s * 12, -34); c.lineTo(s * 16, -16); c.closePath(); P(c, '#3a3040', 3); ell(c, s * 6, -6, 3, 3.5, '#ff3b30', 1); }); c.restore();
  } },
  { id: 'owl', name: 'Owl', grp: 'horror', w: 110, h: 140, draw(c, t) {
    rect(c, -50, -12, 100, 12, '#5b3b1f', 5, 3); ell(c, 0, -62, 38, 50, '#8a6a46', 4); [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 18, -106); c.lineTo(s * 34, -128); c.lineTo(s * 36, -98); c.closePath(); P(c, '#6b4f30', 3); ell(c, s * 17, -80, 15, 16, '#ffd23f', 3.5); ell(c, s * 17 + Math.sin((t || 0) * 1.3) * 3, -80, 6, 8, INK, 1.5); });
    c.beginPath(); c.moveTo(-6, -68); c.lineTo(0, -52); c.lineTo(6, -68); c.closePath(); P(c, '#f2a516', 3); ell(c, 0, -40, 22, 22, '#c9a878', 3);
  } },
  { id: 'skull', name: 'Skull', grp: 'horror', w: 90, h: 90, draw(c) {
    ell(c, 0, -52, 34, 32, '#f1ead8', 4); rect(c, -20, -30, 40, 24, '#f1ead8', 5, 3.5); ell(c, -13, -54, 9, 11, INK, 1); ell(c, 13, -54, 9, 11, INK, 1);
    c.beginPath(); c.moveTo(0, -44); c.lineTo(-4, -34); c.lineTo(4, -34); c.closePath(); c.fillStyle = INK; c.fill(); c.strokeStyle = INK; c.lineWidth = 3; for (let x = -12; x <= 12; x += 8) { c.beginPath(); c.moveTo(x, -22); c.lineTo(x, -8); c.stroke(); }
  } },
  { id: 'candle', name: 'Candle', grp: 'horror', w: 50, h: 110, draw(c, t) {
    rect(c, -16, -62, 32, 62, '#f5efd8', 5); c.beginPath(); c.moveTo(0, -62); c.lineTo(0, -72); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); flame(c, 0, -72, 40, 22, t || 0, 0);
  } },
  { id: 'coffin', name: 'Coffin', grp: 'horror', w: 130, h: 230, draw(c) {
    c.beginPath(); c.moveTo(-26, -226); c.lineTo(26, -226); c.lineTo(58, -160); c.lineTo(40, 0); c.lineTo(-40, 0); c.lineTo(-58, -160); c.closePath(); P(c, '#6b4423'); rect(c, -6, -190, 12, 110, '#c9a56b', 3, 3); rect(c, -26, -160, 52, 12, '#c9a56b', 3, 3);
  } },
  { id: 'tombstone', name: 'Grave', grp: 'horror', w: 100, h: 140, draw(c) {
    c.beginPath(); c.moveTo(-40, 0); c.lineTo(-40, -90); c.arc(0, -90, 40, Math.PI, 0); c.lineTo(40, 0); c.closePath(); P(c, '#9aa0a8'); rect(c, -4, -118, 8, 50, '#6c727a', 2, 2.5); rect(c, -18, -104, 36, 8, '#6c727a', 2, 2.5); ell(c, 0, -2, 56, 10, '#3d4a38', 3);
  } },
  { id: 'deadtree', name: 'Dead tree', grp: 'horror', w: 300, h: 380, draw(c) {
    c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-16, -120, -8, -200); c.lineTo(10, -200); c.quadraticCurveTo(18, -120, 28, 0); c.closePath(); P(c, '#2b2118'); deadBranch(c, 0, -196, -Math.PI / 2 - .3, 90, 5); deadBranch(c, 0, -170, -Math.PI / 2 + .9, 80, 4);
  } },
  { id: 'moon', name: 'Full moon', grp: 'horror', w: 220, h: 220, draw(c) {
    const g = c.createRadialGradient(0, -110, 60, 0, -110, 120); g.addColorStop(0, 'rgba(255,248,210,.5)'); g.addColorStop(1, 'rgba(255,248,210,0)'); c.fillStyle = g; c.fillRect(-120, -230, 240, 240);
    c.beginPath(); c.arc(0, -110, 72, 0, 7); c.fillStyle = '#fff6d2'; c.fill(); c.fillStyle = 'rgba(190,180,140,.5)'; [[-24, -130, 14], [20, -96, 18], [-6, -80, 9], [26, -136, 8]].forEach(a => { c.beginPath(); c.arc(a[0], a[1], a[2], 0, 7); c.fill(); });
  } },
  { id: 'bloodmoon', name: 'Blood moon', grp: 'horror', w: 220, h: 220, draw(c) {
    const g = c.createRadialGradient(0, -110, 60, 0, -110, 120); g.addColorStop(0, 'rgba(255,60,40,.55)'); g.addColorStop(1, 'rgba(255,60,40,0)'); c.fillStyle = g; c.fillRect(-120, -230, 240, 240);
    c.beginPath(); c.arc(0, -110, 72, 0, 7); c.fillStyle = '#d63a2e'; c.fill(); c.fillStyle = 'rgba(110,10,10,.4)'; [[-24, -130, 14], [20, -96, 18], [-6, -80, 9]].forEach(a => { c.beginPath(); c.arc(a[0], a[1], a[2], 0, 7); c.fill(); });
  } },
  { id: 'cobweb', name: 'Cobweb', grp: 'horror', w: 200, h: 200, draw(c) {
    c.strokeStyle = 'rgba(235,235,235,.85)'; c.lineWidth = 2.5; for (let i = 0; i <= 5; i++) { const a = i * Math.PI / 10; c.beginPath(); c.moveTo(-100, -200); c.lineTo(-100 + Math.cos(a) * 200, -200 + Math.sin(a) * 200); c.stroke(); }
    for (let r = 40; r <= 190; r += 38) { c.beginPath(); for (let i = 0; i <= 5; i++) { const a = i * Math.PI / 10, x = -100 + Math.cos(a) * r, y = -200 + Math.sin(a) * r; i ? c.quadraticCurveTo(-100 + Math.cos(a - .15) * r * .9, -200 + Math.sin(a - .15) * r * .9, x, y) : c.moveTo(x, y); } c.stroke(); }
  } },
  { id: 'hauntedhouse', name: 'Haunted house', grp: 'horror', w: 460, h: 440, draw(c, t) {
    c.fillStyle = '#17141f'; c.strokeStyle = INK; c.lineWidth = 4; rect(c, -170, -230, 340, 230, '#1f1a2b', 3); rect(c, 90, -360, 80, 140, '#1f1a2b', 3);
    c.beginPath(); c.moveTo(-190, -228); c.lineTo(0, -340); c.lineTo(190, -228); c.closePath(); P(c, '#2a2238'); c.beginPath(); c.moveTo(80, -358); c.lineTo(130, -430); c.lineTo(180, -358); c.closePath(); P(c, '#2a2238');
    const fl = .75 + .25 * Math.abs(Math.sin((t || 0) * 9) * Math.sin((t || 0) * 3.1)); [[-130, -190], [-50, -190], [30, -190], [-100, -110]].forEach((a, i) => { rect(c, a[0], a[1], 38, 52, i === 1 ? '#2b2740' : 'rgba(255,205,90,' + fl + ')', 3, 3); });
    rect(c, 110, -330, 34, 52, 'rgba(255,205,90,.9)', 3, 3); rect(c, 4, -80, 54, 80, '#0e0b14', 4, 3.5); c.strokeStyle = '#4a4160'; c.lineWidth = 3; for (let x = -190; x <= 190; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, -34); c.stroke(); }
  } },
  { id: 'firepit', name: 'Fire pit (havan)', grp: 'horror', w: 180, h: 150, draw(c, t) {
    const T = t || 0; flame(c, -24, -26, 120, 70, T, 0); flame(c, 26, -26, 96, 60, T, 2); flame(c, 0, -26, 140, 80, T, 4);
    c.save(); c.translate(0, -14); c.rotate(.18); rect(c, -64, -8, 128, 16, '#5b3b1f', 6, 3.5); c.restore(); c.save(); c.translate(0, -14); c.rotate(-.18); rect(c, -64, -8, 128, 16, '#6b4423', 6, 3.5); c.restore();
  } },
  { id: 'trishul', name: 'Trishul', grp: 'horror', w: 80, h: 340, draw(c) {
    rect(c, -5, -300, 10, 300, '#6b4423', 3, 3.5); c.beginPath(); c.moveTo(0, -340); c.lineTo(-10, -306); c.lineTo(10, -306); c.closePath(); P(c, '#b8bcc4', 3); c.beginPath(); c.moveTo(-34, -330); c.quadraticCurveTo(-34, -292, 0, -292); c.quadraticCurveTo(34, -292, 34, -330); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4.5; c.strokeStyle = '#b8bcc4'; c.stroke();
    [-34, 34].forEach(x => { c.beginPath(); c.moveTo(x, -346); c.lineTo(x - 7, -322); c.lineTo(x + 7, -322); c.closePath(); P(c, '#b8bcc4', 3); }); c.beginPath(); c.moveTo(-16, -220); c.lineTo(16, -220); c.lineWidth = 8; c.strokeStyle = '#d94f4f'; c.stroke();
  } },
  { id: 'nimboo', name: 'Lemon and chilli', grp: 'horror', w: 70, h: 150, draw(c, t) {
    const sw = Math.sin((t || 0) * 2) * 4; c.beginPath(); c.moveTo(0, -150); c.lineTo(sw, -120); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); ell(c, sw, -102, 17, 20, '#f2e24a', 3.5);
    for (let i = 0; i < 5; i++) { const x = -22 + i * 11 + sw * .5; c.beginPath(); c.moveTo(x, -78); c.quadraticCurveTo(x + 4, -50, x - 2, -22); c.lineWidth = 7; c.strokeStyle = INK; c.stroke(); c.strokeStyle = '#4fae5c'; c.lineWidth = 3.5; c.stroke(); }
  } }
);

/* ---- More ghosts and a goat ---- */
PROPS.push(
  { id: 'mamdo', name: 'Mamdo bhoot', grp: 'horror', w: 220, h: 330, draw(c, t) {
    const T = t || 0, b = Math.sin(T * 2.2) * 7; c.save(); c.translate(0, -26 + b); c.globalAlpha *= .92;
    c.beginPath(); c.moveTo(-58, 0); c.bezierCurveTo(-90, -110, -70, -230, 0, -232); c.bezierCurveTo(70, -230, 90, -110, 58, 0);
    for (let i = 0; i < 4; i++) { const x = 58 - i * 29; c.quadraticCurveTo(x - 14, 20 + Math.sin(T * 4 + i) * 8, x - 29, 0); } c.closePath(); P(c, '#cfd6c9');
    c.beginPath(); c.moveTo(-90, -170); c.quadraticCurveTo(-150, -200, -160 + Math.sin(T * 3) * 8, -150); c.strokeStyle = INK; c.lineWidth = 22; c.stroke(); c.strokeStyle = '#cfd6c9'; c.lineWidth = 15; c.stroke();
    c.beginPath(); c.moveTo(90, -170); c.quadraticCurveTo(150, -210, 170 - Math.sin(T * 3) * 8, -156); c.strokeStyle = INK; c.lineWidth = 22; c.stroke(); c.strokeStyle = '#cfd6c9'; c.lineWidth = 15; c.stroke();
    ell(c, 0, -262, 52, 56, '#cfd6c9', 4);
    glowEye(c, -19, -268, 10, '#ff3b30'); glowEye(c, 19, -268, 10, '#ff3b30');
    c.beginPath(); c.moveTo(-26, -240); for (let i = 0; i <= 6; i++) c.lineTo(-26 + i * 8.7, -240 + (i % 2 ? 0 : 13)); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.restore();
  } },
  { id: 'shakchunni', name: 'Shakchunni', grp: 'horror', w: 200, h: 330, draw(c, t) {
    const T = t || 0, sw = Math.sin(T * 2) * 6; c.save(); c.translate(0, -4);
    [-1, 1].forEach(s => rect(c, s * 22 - 11, -60, 22, 60, '#f4f4ee', 6));
    c.beginPath(); c.moveTo(-48, -60); c.lineTo(-38, -200); c.lineTo(38, -200); c.lineTo(48, -60); c.closePath(); P(c, '#f4f4ee');
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-40 + i * 6, -80 - i * 38); c.lineTo(40 - i * 6, -80 - i * 38); c.lineWidth = 6; c.strokeStyle = '#c8202b'; c.stroke(); }
    c.beginPath(); c.moveTo(-40, -190); c.quadraticCurveTo(-100, -170 + sw, -112, -110); c.strokeStyle = INK; c.lineWidth = 20; c.stroke(); c.strokeStyle = '#d9a779'; c.lineWidth = 13; c.stroke();
    c.beginPath(); c.moveTo(40, -190); c.quadraticCurveTo(100, -230 - sw, 108, -290); c.strokeStyle = INK; c.lineWidth = 20; c.stroke(); c.strokeStyle = '#d9a779'; c.lineWidth = 13; c.stroke();
    c.beginPath(); c.moveTo(-34, -300); c.bezierCurveTo(-110, -300 + sw, -90, -380 + sw, -70, -420); c.lineTo(-20, -300); c.closePath(); P(c, '#16141c', 3);
    ell(c, 0, -240, 44, 52, '#d9a779', 4);
    c.beginPath(); c.moveTo(-48, -262); c.bezierCurveTo(-60, -320, 60, -320, 48, -262); c.bezierCurveTo(30, -290, -30, -290, -48, -262); c.closePath(); P(c, '#16141c', 3);
    glowEye(c, -16, -240, 8, '#ffd23f'); glowEye(c, 16, -240, 8, '#ffd23f');
    ell(c, 0, -216, 8, 5, '#8a1d28', 2);
    c.restore();
  } },
  { id: 'kobondho', name: 'Kobondho (headless)', grp: 'horror', w: 220, h: 360, draw(c, t) {
    const T = t || 0, a = Math.sin(T * 3) * 10; c.save(); c.translate(0, -2);
    [-1, 1].forEach(s => rect(c, s * 28 - 14, -90, 28, 90, '#3a2c2c', 6));
    c.beginPath(); c.moveTo(-62, -90); c.lineTo(-52, -290); c.lineTo(52, -290); c.lineTo(62, -90); c.closePath(); P(c, '#4a3a3a');
    [-1, 1].forEach(s => { c.beginPath(); c.moveTo(s * 52, -270); c.quadraticCurveTo(s * 120, -250 + a * s, s * 134, -190 + a); c.strokeStyle = INK; c.lineWidth = 30; c.stroke(); c.strokeStyle = '#4a3a3a'; c.lineWidth = 22; c.stroke(); });
    glowEye(c, -20, -225, 12, '#ff8a00'); glowEye(c, 20, -225, 12, '#ff8a00');
    c.beginPath(); c.moveTo(-32, -170); for (let i = 0; i <= 8; i++) c.lineTo(-32 + i * 8, -170 + (i % 2 ? 0 : 18)); c.lineTo(32, -168); c.closePath(); c.fillStyle = '#e8e0cf'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.ellipse(0, -290, 52, 9, 0, 0, 7); c.fillStyle = '#7a1620'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
    c.restore();
  } },
  { id: 'goat', name: 'Goat', w: 220, h: 170, draw(c, t) {
    const T = t || 0, tl = Math.sin(T * 5) * 5;
    [-60, -38, 40, 62].forEach(x => rect(c, x - 7, -70, 14, 70, '#e9e4d8', 4));
    ell(c, 0, -100, 78, 38, '#f1ede1');
    c.beginPath(); c.moveTo(-76, -118); c.lineTo(-96, -140 + tl); c.lineTo(-70, -100); c.closePath(); P(c, '#f1ede1', 3);
    ell(c, 82, -138, 28, 24, '#f1ede1');
    c.beginPath(); c.moveTo(70, -158); c.quadraticCurveTo(52, -208, 84, -200); c.lineWidth = 8; c.strokeStyle = INK; c.stroke(); c.lineWidth = 4; c.strokeStyle = '#d8cdb5'; c.stroke();
    c.beginPath(); c.moveTo(100, -118); c.lineTo(96, -92); c.lineTo(110, -112); c.closePath(); P(c, '#f1ede1', 3);
    ell(c, 56, -144, 15, 7, '#e0d6c0', 3, .5); ell(c, 92, -144, 5, 6, INK, 2);
  } }
);

/* ---- Animals (all face right; use the Flip button to turn them) ---- */
PROPS.push(
  { id: 'tiger', name: 'Tiger (bagh)', w: 250, h: 180, draw(c, t) {
    const sw = Math.sin(t * 3) * 10;
    curve(c, [-78, -100, -130, -120 + sw, -125, -170 + sw], 16, '#f08a24');
    [-62, 52].forEach(x => leg(c, x - 4, -70, 70, 24, '#e47a1a'));
    c.beginPath(); c.ellipse(0, -98, 88, 46, 0, 0, 7); P(c, '#f08a24');
    c.save(); c.clip(); c.strokeStyle = '#3a2210'; c.lineWidth = 7; [-55, -30, -5, 20, 45, 68].forEach(x => { c.beginPath(); c.moveTo(x, -150); c.quadraticCurveTo(x + 10, -115, x - 2, -60); c.stroke(); }); c.restore();
    c.beginPath(); c.ellipse(0, -98, 88, 46, 0, 0, 7); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    [-32, 78].forEach(x => leg(c, x - 4, -70, 70, 24, '#f08a24'));
    ell(c, 82, -62, 14, 6, '#fff', 3);
    ell(c, 92, -130, 42, 38, '#f08a24'); ell(c, 70, -164, 13, 13, '#f08a24'); ell(c, 112, -164, 13, 13, '#f08a24');
    ell(c, 110, -118, 24, 17, '#fff4e0', 3); ell(c, 124, -127, 6, 4, '#c0392b', 2);
    c.strokeStyle = '#3a2210'; c.lineWidth = 5; [[78, -162, 78, -148], [92, -168, 92, -150], [106, -162, 106, -148]].forEach(l => { c.beginPath(); c.moveTo(l[0], l[1]); c.lineTo(l[2], l[3]); c.stroke(); });
    eyeDot(c, 98, -138, 5); eyeDot(c, 76, -136, 4);
    c.beginPath(); c.moveTo(108, -112); c.quadraticCurveTo(118, -104, 128, -110); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'lion', name: 'Lion (shingho)', w: 250, h: 190, draw(c, t) {
    const sw = Math.sin(t * 3) * 9;
    curve(c, [-80, -90, -130, -110 + sw, -128, -150 + sw], 12, '#d9a441'); ell(c, -128, -156 + sw, 12, 16, '#7a4a1e', 3);
    [-62, 48].forEach(x => leg(c, x - 4, -66, 66, 24, '#c98f2f'));
    ell(c, 0, -92, 88, 44, '#e3b25a');
    [-32, 74].forEach(x => leg(c, x - 4, -66, 66, 24, '#e3b25a'));
    c.beginPath(); c.arc(92, -126, 56, 0, 7); P(c, '#8a4f1f');
    ell(c, 92, -122, 38, 36, '#f0c46e'); ell(c, 110, -112, 22, 16, '#fff0cf', 3); ell(c, 122, -120, 6, 4, '#7a2a20', 2);
    ell(c, 74, -154, 10, 10, '#f0c46e'); ell(c, 108, -156, 10, 10, '#f0c46e');
    eyeDot(c, 100, -132, 5); eyeDot(c, 78, -130, 4);
    c.beginPath(); c.moveTo(106, -102); c.quadraticCurveTo(116, -96, 126, -102); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'elephant', name: 'Elephant (hati)', w: 320, h: 240, draw(c, t) {
    const sw = Math.sin(t * 2) * 8, sw2 = Math.sin(t * 2.4) * 6;
    curve(c, [-110, -150, -128, -120, -120, -90 + sw], 10, '#8e98a3');
    [-70, 70].forEach(x => leg(c, x - 18, -90, 90, 44, '#7d8792'));
    ell(c, 0, -140, 118, 80, '#9aa5b0');
    [-26, 108].forEach(x => leg(c, x - 18, -90, 90, 44, '#9aa5b0'));
    ell(c, 112, -160, 54, 52, '#9aa5b0');
    curve(c, [150, -140, 190, -100 + sw2, 170, -50 + sw2], 34, '#9aa5b0');
    c.beginPath(); c.moveTo(138, -120); c.quadraticCurveTo(190, -108, 196, -80); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#fffbe8'; c.stroke();
    ell(c, 78, -156, 36, 52, '#8a95a1', 4, .15); ell(c, 82, -150, 22, 36, '#e7a6a6', 2, .15);
    eyeDot(c, 128, -176, 6);
  } },
  { id: 'horse', name: 'Horse (ghora)', w: 250, h: 260, draw(c, t) {
    const sw = Math.sin(t * 3) * 10;
    curve(c, [-86, -140, -130, -110 + sw, -118, -50 + sw], 20, '#3b2416');
    [-64, 56].forEach(x => { leg(c, x - 6, -100, 100, 15, '#8a5a34'); });
    ell(c, 0, -130, 92, 42, '#a8693a');
    [-38, 80].forEach(x => { leg(c, x - 6, -100, 100, 15, '#a8693a'); c.beginPath(); rr(c, x - 9, -10, 18, 10, 3); P(c, '#2a1d17', 3); });
    c.beginPath(); c.moveTo(56, -150); c.lineTo(78, -250); c.lineTo(118, -244); c.lineTo(100, -130); c.closePath(); P(c, '#a8693a');
    ell(c, 118, -238, 34, 20, '#a8693a', 4, .5); ell(c, 142, -228, 6, 8, '#6b3f20', 2);
    c.beginPath(); c.moveTo(80, -252); c.lineTo(86, -280); c.lineTo(98, -250); c.closePath(); P(c, '#a8693a', 3);
    c.beginPath(); c.moveTo(70, -250); c.quadraticCurveTo(50, -210 + sw / 2, 58, -156); c.lineTo(72, -170); c.quadraticCurveTo(74, -210, 84, -240); c.closePath(); P(c, '#3b2416', 3);
    eyeDot(c, 116, -244, 5);
  } },
  { id: 'deer', name: 'Deer (horin)', w: 200, h: 240, draw(c, t) {
    [-50, 44].forEach(x => leg(c, x - 5, -90, 90, 12, '#b27a43'));
    ell(c, 0, -112, 70, 34, '#c58c52');
    [-28, 64].forEach(x => leg(c, x - 5, -90, 90, 12, '#c58c52'));
    c.fillStyle = '#fff'; [[-30, -122], [-6, -130], [20, -118], [-14, -104], [34, -106]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 4, 0, 7); c.fill(); });
    c.beginPath(); c.moveTo(48, -128); c.lineTo(66, -196); c.lineTo(90, -192); c.lineTo(78, -120); c.closePath(); P(c, '#c58c52');
    ell(c, 86, -198, 24, 16, '#c58c52', 4, .3); ell(c, 104, -194, 5, 5, INK, 2);
    ell(c, 74, -216, 8, 12, '#c58c52', 3, -.5);
    c.strokeStyle = '#6b4423'; c.lineWidth = 5; c.lineCap = 'round'; [[78, -212, 70, -250, 58, -270], [70, -250, 84, -262], [80, -214, 96, -246, 108, -262], [96, -246, 84, -260]].forEach(a => { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); if (a[4]) c.lineTo(a[4], a[5]); c.stroke(); }); c.lineCap = 'butt';
    eyeDot(c, 88, -202, 4);
  } },
  { id: 'monkey', name: 'Monkey (bandor)', w: 130, h: 200, draw(c, t) {
    const sw = Math.sin(t * 3) * 14;
    curve(c, [-30, -40, -90, -40, -80 + sw, -110, -70 + sw, -140], 12, '#8a5a34');
    [-22, 22].forEach(x => leg(c, x - 11, -34, 34, 22, '#8a5a34'));
    ell(c, 0, -80, 38, 48, '#9a6a3f');
    ell(c, 0, -70, 22, 30, '#e8c9a0', 3);
    curve(c, [-34, -96, -56, -70, -50, -44], 13, '#9a6a3f'); curve(c, [34, -96, 56, -70, 50, -44], 13, '#9a6a3f');
    ell(c, 0, -146, 38, 34, '#9a6a3f'); ell(c, -38, -148, 13, 13, '#9a6a3f'); ell(c, 38, -148, 13, 13, '#9a6a3f'); ell(c, -38, -148, 7, 7, '#e8c9a0', 2); ell(c, 38, -148, 7, 7, '#e8c9a0', 2);
    ell(c, 0, -138, 25, 22, '#e8c9a0', 3); eyeDot(c, -10, -154, 4); eyeDot(c, 10, -154, 4);
    c.beginPath(); c.arc(0, -132, 8, .2, Math.PI - .2); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'snake', name: 'Snake (shaap)', w: 260, h: 150, draw(c, t) {
    c.lineCap = 'round'; const pts = []; for (let i = 0; i <= 40; i++) { const x = -110 + i * 5.2, y = -24 + Math.sin(i * .5 - t * 4) * 18 - i * .8; pts.push([x, y]); }
    const path = () => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
    path(); c.strokeStyle = INK; c.lineWidth = 32; c.stroke(); path(); c.strokeStyle = '#5aa03c'; c.lineWidth = 24; c.stroke();
    c.setLineDash([8, 22]); path(); c.strokeStyle = '#2f6f24'; c.lineWidth = 14; c.stroke(); c.setLineDash([]);
    const h = pts[40]; ell(c, h[0] + 12, h[1] - 6, 26, 18, '#5aa03c', 4, -.3); eyeDot(c, h[0] + 16, h[1] - 12, 4);
    c.beginPath(); c.moveTo(h[0] + 36, h[1] - 8); c.lineTo(h[0] + 54, h[1] - 12); c.moveTo(h[0] + 46, h[1] - 10); c.lineTo(h[0] + 54, h[1] - 3); c.strokeStyle = '#d83b3b'; c.lineWidth = 3; c.stroke(); c.lineCap = 'butt';
  } },
  { id: 'rabbit', name: 'Rabbit (khargosh)', w: 110, h: 180, draw(c, t) {
    const ear = Math.sin(t * 3) * 4;
    ell(c, -42, -34, 18, 14, '#fff', 3);
    ell(c, 0, -46, 44, 38, '#fff'); ell(c, 30, -30, 16, 12, '#fff', 3);
    ell(c, 18, -106, 30, 28, '#fff'); ell(c, 8, -150 - ear, 10, 30, '#fff', 3, -.1); ell(c, 30, -150 + ear, 10, 30, '#fff', 3, .1); ell(c, 8, -150 - ear, 5, 22, '#f5b3c0', 1, -.1); ell(c, 30, -150 + ear, 5, 22, '#f5b3c0', 1, .1);
    eyeDot(c, 28, -110, 4); ell(c, 46, -102, 5, 4, '#f08aa0', 2);
  } },
  { id: 'duck', name: 'Duck (hash)', w: 140, h: 120, draw(c, t) {
    const b = Math.sin(t * 5) * 3;
    [-14, 12].forEach(x => { c.beginPath(); c.moveTo(x, -22); c.lineTo(x, -4); c.lineTo(x + 14, 0); c.lineTo(x - 4, 0); c.closePath(); P(c, '#f08a24', 3); });
    ell(c, -6, -52 + b, 48, 34, '#fff'); c.beginPath(); c.moveTo(-50, -62 + b); c.quadraticCurveTo(-62, -80 + b, -54, -84 + b); c.quadraticCurveTo(-40, -70 + b, -36, -60 + b); c.closePath(); P(c, '#fff', 3);
    ell(c, -8, -50 + b, 22, 16, '#e8ecf0', 3, .2);
    ell(c, 30, -92 + b, 24, 22, '#fff'); c.beginPath(); c.moveTo(48, -92 + b); c.quadraticCurveTo(70, -96 + b, 66, -84 + b); c.quadraticCurveTo(56, -80 + b, 46, -82 + b); c.closePath(); P(c, '#f5a623', 3);
    eyeDot(c, 34, -98 + b, 4);
  } },
  { id: 'hen', name: 'Hen (murgi)', w: 130, h: 140, draw(c, t) {
    const pk = Math.max(0, Math.sin(t * 4)) * 6;
    [-10, 14].forEach(x => { c.beginPath(); c.moveTo(x, -28); c.lineTo(x, -2); c.lineTo(x + 10, 0); c.lineTo(x - 4, 0); c.closePath(); P(c, '#e5b53a', 3); });
    c.beginPath(); c.moveTo(-34, -70); c.quadraticCurveTo(-70, -96, -54, -104); c.quadraticCurveTo(-40, -90, -22, -74); c.closePath(); P(c, '#a8451c', 3);
    ell(c, 0, -54, 44, 34, '#c9622a'); ell(c, -4, -52, 24, 16, '#a8451c', 3, .2);
    ell(c, 30, -92 + pk, 20, 20, '#c9622a'); ell(c, 28, -114 + pk, 8, 8, '#d92f2f', 3); ell(c, 36, -112 + pk, 6, 7, '#d92f2f', 3);
    c.beginPath(); c.moveTo(46, -94 + pk); c.lineTo(62, -90 + pk); c.lineTo(46, -86 + pk); c.closePath(); P(c, '#f5a623', 3); ell(c, 46, -78 + pk, 4, 7, '#d92f2f', 2);
    eyeDot(c, 36, -98 + pk, 3.5);
  } },
  { id: 'rooster', name: 'Rooster (morog)', w: 160, h: 190, draw(c, t) {
    const cr = Math.sin(t * 2) * 3;
    [-10, 16].forEach(x => { c.beginPath(); c.moveTo(x, -34); c.lineTo(x, -2); c.lineTo(x + 12, 0); c.lineTo(x - 4, 0); c.closePath(); P(c, '#e5b53a', 3); });
    [['#2d6cdf', -.9], ['#1f9d55', -.55], ['#d92f2f', -.2]].forEach(([col, a], i) => { c.save(); c.translate(-30, -70); c.rotate(a + cr / 60); c.beginPath(); c.ellipse(-34, -4, 42, 12, 0, 0, 7); P(c, col, 3); c.restore(); });
    ell(c, 0, -66, 46, 38, '#c9622a'); ell(c, -4, -64, 26, 18, '#f2c14e', 3, .2);
    ell(c, 30, -118, 20, 24, '#c9622a'); [[22, -144], [32, -148], [42, -142]].forEach(p => ell(c, p[0], p[1], 7, 9, '#d92f2f', 3));
    c.beginPath(); c.moveTo(46, -120); c.lineTo(64, -114); c.lineTo(46, -108); c.closePath(); P(c, '#f5a623', 3); ell(c, 46, -100, 4, 8, '#d92f2f', 2);
    eyeDot(c, 36, -124, 3.5);
  } },
  { id: 'parrot', name: 'Parrot (tiya)', w: 120, h: 200, draw(c, t) {
    const tl = Math.sin(t * 2) * 3;
    c.beginPath(); c.moveTo(-14, -70); c.quadraticCurveTo(-30 + tl, -30, -20 + tl, 0); c.lineTo(8, 0); c.quadraticCurveTo(10, -30, 14, -70); c.closePath(); P(c, '#2d6cdf', 3);
    ell(c, 0, -102, 30, 44, '#35b24a'); ell(c, -10, -96, 14, 28, '#2a8f3a', 3, .1);
    ell(c, 8, -154, 24, 24, '#35b24a'); ell(c, 8, -170, 12, 8, '#e8b82a', 2);
    c.beginPath(); c.moveTo(24, -160); c.quadraticCurveTo(48, -164, 44, -142); c.quadraticCurveTo(38, -150, 24, -146); c.closePath(); P(c, '#d92f2f', 3);
    ell(c, 16, -156, 6, 6, '#fff', 2); eyeDot(c, 17, -156, 3);
    c.beginPath(); c.moveTo(-34, -40); c.lineTo(34, -40); c.lineWidth = 8; c.strokeStyle = '#8a5a34'; c.stroke();
  } },
  { id: 'peacock', name: 'Peacock (moyur)', w: 280, h: 250, draw(c, t) {
    const sp = Math.sin(t * 1.5) * .05;
    for (let i = 0; i < 9; i++) { const a = -Math.PI * .95 + i * .26 + sp; c.save(); c.translate(-10, -100); c.rotate(a + Math.PI / 2 * 0); const L = 118; c.beginPath(); c.ellipse(Math.cos(a) * L * .55, Math.sin(a) * L * .55, 20, L * .5, a + Math.PI / 2, 0, 7); P(c, '#1f9d8a', 3); ell(c, Math.cos(a) * L * .95, Math.sin(a) * L * .95, 11, 14, '#2d6cdf', 2.5, a + Math.PI / 2); ell(c, Math.cos(a) * L * .95, Math.sin(a) * L * .95, 5, 6, '#f2c14e', 2, a + Math.PI / 2); c.restore(); }
    [-6, 18].forEach(x => { c.beginPath(); c.moveTo(x, -40); c.lineTo(x, -2); c.lineTo(x + 12, 0); c.lineTo(x - 4, 0); c.closePath(); P(c, '#8a5a34', 3); });
    ell(c, 0, -80, 38, 34, '#1d6fd0'); ell(c, 10, -118, 14, 40, '#1d6fd0', 4, .1);
    ell(c, 22, -158, 16, 16, '#1d6fd0'); [[16, -178], [22, -182], [28, -178]].forEach(p => { c.beginPath(); c.moveTo(p[0], p[1] + 6); c.lineTo(p[0], p[1]); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); ell(c, p[0], p[1] - 1, 3, 3, '#1f9d8a', 1.5); });
    c.beginPath(); c.moveTo(34, -160); c.lineTo(48, -156); c.lineTo(34, -152); c.closePath(); P(c, '#f5a623', 3); eyeDot(c, 26, -162, 3);
  } },
  { id: 'eagle', name: 'Eagle (chil)', w: 170, h: 230, draw(c, t) {
    c.beginPath(); c.moveTo(-16, -90); c.lineTo(-30, -6); c.lineTo(12, -6); c.lineTo(20, -90); c.closePath(); P(c, '#6b4423', 3);
    [-12, 10].forEach(x => { c.beginPath(); c.moveTo(x, -26); c.lineTo(x, -4); c.lineTo(x + 12, 0); c.lineTo(x - 6, 0); c.closePath(); P(c, '#f2c14e', 3); });
    ell(c, 0, -116, 44, 66, '#7a4e2a'); ell(c, -22, -110, 20, 48, '#5f3a1c', 3, .1); ell(c, 6, -128, 26, 40, '#f3ead6', 2.5);
    ell(c, 6, -190, 26, 26, '#fbfbf5'); c.beginPath(); c.moveTo(22, -196); c.quadraticCurveTo(52, -198, 46, -170); c.quadraticCurveTo(40, -184, 22, -178); c.closePath(); P(c, '#f2c14e', 3);
    c.beginPath(); c.moveTo(0, -204); c.lineTo(34, -200); c.lineWidth = 6; c.strokeStyle = '#5f3a1c'; c.stroke(); eyeDot(c, 18, -192, 4);
  } },
  { id: 'flybird', name: 'Flying bird', w: 120, h: 80, draw(c, t) {
    const f = Math.sin(t * 9), y = -40;
    c.save(); c.translate(0, y); c.beginPath(); c.moveTo(-10, -6); c.quadraticCurveTo(-34, -40 * f - 10, -58, -34 * f); c.quadraticCurveTo(-36, -4, -6, 4); c.closePath(); P(c, '#4a5a78', 3);
    ell(c, 0, 4, 34, 18, '#6c7f9f'); ell(c, 30, -2, 14, 13, '#6c7f9f'); c.beginPath(); c.moveTo(42, -3); c.lineTo(56, 0); c.lineTo(42, 3); c.closePath(); P(c, '#f5a623', 2.5); eyeDot(c, 34, -5, 2.6);
    c.beginPath(); c.moveTo(-6, -6); c.quadraticCurveTo(10, -50 * f - 10, 34, -40 * f); c.quadraticCurveTo(20, -8, 8, 2); c.closePath(); P(c, '#8da0c0', 3);
    c.beginPath(); c.moveTo(-30, 6); c.lineTo(-58, 12); c.lineTo(-34, 14); c.closePath(); P(c, '#4a5a78', 3); c.restore();
  } },
  { id: 'fish', name: 'Fish (mach)', w: 150, h: 90, draw(c, t) {
    const s = Math.sin(t * 6) * 8; c.save(); c.translate(0, -45);
    c.beginPath(); c.moveTo(-46, 0); c.lineTo(-78, -22 + s); c.lineTo(-78, 22 + s); c.closePath(); P(c, '#f27f2a', 3);
    ell(c, 0, 0, 56, 32, '#f6a13a'); c.beginPath(); c.moveTo(-10, -30); c.quadraticCurveTo(6, -52, 24, -28); c.closePath(); P(c, '#f27f2a', 3);
    c.save(); c.beginPath(); c.ellipse(0, 0, 56, 32, 0, 0, 7); c.clip(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 8; [-14, 6, 26].forEach(x => { c.beginPath(); c.moveTo(x, -34); c.lineTo(x - 6, 34); c.stroke(); }); c.restore();
    ell(c, 0, 0, 56, 32, 'rgba(0,0,0,0)', 4); eyeDot(c, 34, -6, 5); c.beginPath(); c.arc(44, 6, 8, 0, 1.2); c.lineWidth = 2.5; c.strokeStyle = INK; c.stroke(); c.restore();
  } },
  { id: 'frog', name: 'Frog (bang)', w: 130, h: 100, draw(c, t) {
    const b = Math.sin(t * 3) * 2.5;
    [-46, 46].forEach(x => ell(c, x, -14, 24, 12, '#4fa83a', 3)); ell(c, 0, -40 + b, 50, 34, '#5cb946'); ell(c, 0, -26, 30, 18, '#d6efb0', 2.5);
    [-28, 28].forEach(x => { ell(c, x, -76 + b, 16, 16, '#5cb946'); ell(c, x, -76 + b, 9, 9, '#fff', 2); eyeDot(c, x + 1, -76 + b, 4.5); });
    c.beginPath(); c.arc(0, -52 + b, 26, .15, Math.PI - .15); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'buffalo', name: 'Buffalo (mohish)', w: 290, h: 190, draw(c, t) {
    const sw = Math.sin(t * 2.5) * 8;
    curve(c, [-96, -110, -122, -90, -112, -50 + sw], 10, '#3d3f46');
    [-66, 58].forEach(x => leg(c, x - 14, -76, 76, 30, '#34363d'));
    ell(c, 0, -112, 100, 52, '#4a4d56');
    [-28, 92].forEach(x => leg(c, x - 14, -76, 76, 30, '#4a4d56'));
    ell(c, 104, -118, 38, 34, '#4a4d56'); ell(c, 128, -106, 22, 20, '#2f3138', 3); ell(c, 134, -108, 4, 5, '#111', 1);
    c.beginPath(); c.moveTo(78, -142); c.quadraticCurveTo(48, -170, 66, -200); c.quadraticCurveTo(76, -170, 96, -146); c.closePath(); P(c, '#d8d2c0', 3);
    c.beginPath(); c.moveTo(114, -146); c.quadraticCurveTo(144, -170, 126, -200); c.quadraticCurveTo(114, -170, 100, -146); c.closePath(); P(c, '#d8d2c0', 3);
    ell(c, 86, -130, 12, 8, '#3d3f46', 3, .4); eyeDot(c, 112, -128, 4.5);
  } },
  { id: 'bear', name: 'Bear (bhalluk)', w: 220, h: 230, draw(c, t) {
    const br = Math.sin(t * 2) * 2;
    [-40, 40].forEach(x => ell(c, x, -18, 28, 18, '#5a3a22', 3.5));
    ell(c, 0, -96 + br, 64, 76, '#6b4527'); ell(c, 0, -80, 38, 48, '#a67c52', 3);
    [-58, 58].forEach(x => ell(c, x, -102, 20, 42, '#6b4527', 3.5, x < 0 ? .3 : -.3));
    ell(c, 0, -190 + br, 48, 42, '#6b4527'); [-34, 34].forEach(x => { ell(c, x, -226 + br, 16, 16, '#6b4527'); ell(c, x, -226 + br, 8, 8, '#a67c52', 2); });
    ell(c, 0, -176 + br, 24, 18, '#a67c52', 3); ell(c, 0, -182 + br, 8, 6, INK, 2); eyeDot(c, -17, -198 + br, 4.5); eyeDot(c, 17, -198 + br, 4.5);
    c.beginPath(); c.arc(0, -172 + br, 9, .2, Math.PI - .2); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'crocodile', name: 'Crocodile (kumir)', w: 330, h: 100, draw(c, t) {
    const m = (Math.sin(t * 2.2) * .5 + .5) * 14;
    curve(c, [-150, -30, -190, -38, -200, -52], 26, '#4f8c3a');
    [-80, 60].forEach(x => leg(c, x - 12, -34, 34, 24, '#3f7430'));
    ell(c, -30, -44, 130, 30, '#5a9c44');
    c.save(); c.beginPath(); c.ellipse(-30, -44, 130, 30, 0, 0, 7); c.clip(); c.fillStyle = '#3f7430'; for (let x = -150; x < 90; x += 26) { c.beginPath(); c.moveTo(x, -76); c.lineTo(x + 13, -56); c.lineTo(x + 26, -76); c.fill(); } c.restore();
    c.beginPath(); c.moveTo(90, -56); c.lineTo(168, -48 - m); c.lineTo(168, -42 - m); c.lineTo(90, -34); c.closePath(); P(c, '#5a9c44');
    c.beginPath(); c.moveTo(94, -34); c.lineTo(166, -40 - m / 3); c.lineTo(164, -24 + m / 2); c.lineTo(92, -22); c.closePath(); P(c, '#4a8a36');
    c.fillStyle = '#fff'; for (let x = 108; x < 160; x += 14) { c.beginPath(); c.moveTo(x, -42 - m * .6); c.lineTo(x + 5, -34 - m * .3); c.lineTo(x + 10, -42 - m * .6); c.fill(); }
    ell(c, 94, -66, 12, 12, '#5a9c44', 3); eyeDot(c, 96, -68, 4);
  } },
  { id: 'pigeon', name: 'Pigeon (kobutor)', w: 110, h: 110, draw(c, t) {
    const pk = Math.sin(t * 4) * 3;
    [-6, 12].forEach(x => { c.beginPath(); c.moveTo(x, -20); c.lineTo(x, -2); c.lineTo(x + 8, 0); c.lineTo(x - 3, 0); c.closePath(); P(c, '#e07a8a', 2.5); });
    c.beginPath(); c.moveTo(-26, -40); c.lineTo(-52, -24); c.lineTo(-30, -26); c.closePath(); P(c, '#8d96a3', 3);
    ell(c, 0, -42, 34, 26, '#a3acb8'); ell(c, -4, -40, 18, 12, '#7f8999', 3, .2); ell(c, 22, -66 + pk, 15, 15, '#8d9bb0'); ell(c, 14, -56, 14, 8, '#6dbd9c', 3, .5);
    c.beginPath(); c.moveTo(34, -68 + pk); c.lineTo(46, -64 + pk); c.lineTo(34, -61 + pk); c.closePath(); P(c, '#f5a623', 2.5); eyeDot(c, 26, -70 + pk, 3);
  } }
);

/* ---- Houses and buildings (the bottom centre sits on the ground) ---- */
PROPS.push(
  { id: 'kutir', name: 'Mud hut (kutir)', w: 260, h: 210, draw(c, t) {
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(-100, -90); c.lineTo(100, -90); c.lineTo(100, 0); c.closePath(); P(c, '#c08a5a');
    c.strokeStyle = 'rgba(90,55,30,.35)'; c.lineWidth = 3; [-60, -30, 0].forEach(y => { c.beginPath(); c.moveTo(-98, y - 10); c.lineTo(98, y - 10); c.stroke(); });
    c.beginPath(); c.moveTo(-130, -86); c.lineTo(0, -208); c.lineTo(130, -86); c.closePath(); P(c, '#d9b45a');
    c.strokeStyle = '#a8812f'; c.lineWidth = 3; for (let x = -100; x <= 100; x += 20) { c.beginPath(); c.moveTo(x * .12, -200); c.lineTo(x * .95, -90); c.stroke(); }
    door(c, -22, -66, 44, 66, '#6b4423'); win(c, 54, -70, 30, 30, false);
    c.beginPath(); c.moveTo(-100, 0); c.lineTo(100, 0); c.lineWidth = 5; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'brickhouse', name: 'Brick house (pakka bari)', w: 300, h: 250, draw(c, t) {
    c.beginPath(); c.rect(-120, -130, 240, 130); P(c, '#c8553d');
    c.save(); c.beginPath(); c.rect(-120, -130, 240, 130); c.clip(); c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2; for (let y = -130; y < 0; y += 13) { c.beginPath(); c.moveTo(-120, y); c.lineTo(120, y); c.stroke(); for (let x = -120 + ((y / 13) % 2 ? 0 : 20); x < 120; x += 40) { c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 13); c.stroke(); } } c.restore();
    c.beginPath(); c.rect(-120, -130, 240, 130); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-140, -126); c.lineTo(-90, -232); c.lineTo(90, -232); c.lineTo(140, -126); c.closePath(); P(c, '#7a3b2e');
    c.beginPath(); c.rect(70, -260, 26, 40); P(c, '#a3482f', 3.5);
    door(c, -22, -90, 44, 90, '#f0e6d2'); win(c, -100, -104, 46, 46, true); win(c, 60, -104, 46, 46, false);
  } },
  { id: 'building', name: 'Apartment building', w: 220, h: 480, draw(c, t) {
    c.beginPath(); c.rect(-90, -440, 180, 440); P(c, '#b9c2cc');
    c.beginPath(); c.rect(-100, -452, 200, 18); P(c, '#8a95a1', 3.5);
    for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) { const lit = (r * 3 + k * 5) % 4 === 0; win(c, -70 + k * 52, -415 + r * 62, 34, 40, lit); }
    door(c, -22, -60, 44, 60, '#4a5a78'); c.beginPath(); c.rect(-34, -66, 68, 8); P(c, '#6b7a8f', 3);
  } },
  { id: 'mosque', name: 'Mosque (masjid)', w: 340, h: 340, draw(c, t) {
    c.beginPath(); c.rect(-100, -110, 200, 110); P(c, '#f1e9d6');
    c.beginPath(); c.arc(0, -110, 70, Math.PI, 0); P(c, '#2f9d7a');
    c.beginPath(); c.moveTo(0, -180); c.lineTo(0, -214); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.arc(0, -224, 10, .5, 5.8); c.lineWidth = 4; c.strokeStyle = '#f2c14e'; c.stroke();
    [-140, 140].forEach(x => { c.beginPath(); c.rect(x - 16, -270, 32, 270); P(c, '#f1e9d6'); c.beginPath(); c.moveTo(x - 20, -270); c.lineTo(x, -310); c.lineTo(x + 20, -270); c.closePath(); P(c, '#2f9d7a'); c.beginPath(); c.moveTo(x, -310); c.lineTo(x, -330); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); win(c, x - 6, -240, 12, 24, true); win(c, x - 6, -170, 12, 24, true); });
    c.beginPath(); c.moveTo(-26, 0); c.lineTo(-26, -60); c.quadraticCurveTo(0, -96, 26, -60); c.lineTo(26, 0); c.closePath(); P(c, '#6b4423');
    [-70, 70].forEach(x => { c.beginPath(); c.moveTo(x - 14, -20); c.lineTo(x - 14, -66); c.quadraticCurveTo(x, -88, x + 14, -66); c.lineTo(x + 14, -20); c.closePath(); P(c, '#8fd0e8', 3); });
  } },
  { id: 'temple', name: 'Temple (mandir)', w: 240, h: 320, draw(c, t) {
    c.beginPath(); c.rect(-80, -90, 160, 90); P(c, '#f3dcc0');
    c.beginPath(); c.moveTo(-86, -90); c.quadraticCurveTo(-70, -200, 0, -290); c.quadraticCurveTo(70, -200, 86, -90); c.closePath(); P(c, '#e8a05c');
    c.strokeStyle = '#b9702f'; c.lineWidth = 3; [-200, -160, -120].forEach(y => { c.beginPath(); c.moveTo(-56 + (y + 290) * .12, y); c.lineTo(56 - (y + 290) * .12, y); c.stroke(); });
    c.beginPath(); c.moveTo(0, -290); c.lineTo(0, -318); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(0, -318); c.lineTo(22 + Math.sin(t * 3) * 3, -308); c.lineTo(0, -300); c.closePath(); P(c, '#e03b3b', 2.5);
    c.beginPath(); c.moveTo(-24, 0); c.lineTo(-24, -58); c.quadraticCurveTo(0, -84, 24, -58); c.lineTo(24, 0); c.closePath(); P(c, '#6b2f1f');
  } },
  { id: 'school', name: 'School building', w: 360, h: 250, draw(c, t) {
    c.beginPath(); c.rect(-150, -120, 300, 120); P(c, '#f2d98a');
    c.beginPath(); c.moveTo(-160, -120); c.lineTo(-120, -160); c.lineTo(120, -160); c.lineTo(160, -120); c.closePath(); P(c, '#c0603a');
    [-120, -70, 40, 90].forEach(x => win(c, x, -100, 36, 40, true)); door(c, -22, -76, 44, 76, '#6b4423');
    c.beginPath(); c.rect(-50, -150, 100, 26); P(c, '#fff', 3); c.fillStyle = INK; c.font = '700 17px sans-serif'; c.textAlign = 'center'; c.fillText('SCHOOL', 0, -131);
    c.beginPath(); c.moveTo(0, -160); c.lineTo(0, -246); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(0, -244); c.quadraticCurveTo(24, -240 + Math.sin(t * 4) * 4, 46, -238 + Math.sin(t * 4 + 1) * 5); c.lineTo(46, -214); c.quadraticCurveTo(24, -218, 0, -218); c.closePath(); P(c, '#1a9a5a', 3); ell(c, 22, -228, 6, 6, '#d92f2f', 1.5);
  } },
  { id: 'hospital', name: 'Hospital', w: 330, h: 260, draw(c, t) {
    c.beginPath(); c.rect(-140, -170, 280, 170); P(c, '#f4f6f8');
    c.beginPath(); c.rect(-140, -170, 280, 24); P(c, '#d94f4f', 3.5);
    [-110, -60, 30, 80].forEach(x => { win(c, x, -130, 30, 36, true); win(c, x, -78, 30, 36, false); });
    door(c, -24, -66, 48, 66, '#8fd0e8');
    c.beginPath(); c.arc(0, -214, 36, 0, 7); P(c, '#fff', 3.5); c.fillStyle = '#d92f2f'; c.fillRect(-7, -234, 14, 40); c.fillRect(-20, -221, 40, 14); c.strokeStyle = INK; c.lineWidth = 2.5; c.strokeRect(-7, -234, 14, 40);
    c.beginPath(); c.rect(-12, -184, 24, 14); P(c, '#fff', 0.1);
  } },
  { id: 'shop', name: 'Shop (dokan)', w: 260, h: 200, draw(c, t) {
    c.beginPath(); c.rect(-100, -130, 200, 130); P(c, '#e8c98a');
    c.beginPath(); c.moveTo(-116, -118); c.lineTo(116, -118); c.lineTo(104, -90); c.lineTo(-104, -90); c.closePath(); P(c, '#d94f4f', 3.5);
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-116 + i * 38.7 + 19, -118); c.lineTo(-116 + i * 38.7 + 19, -90); c.strokeStyle = '#fff'; c.lineWidth = 12; c.stroke(); }
    c.beginPath(); c.rect(-70, -166, 140, 34); P(c, '#fff8e0', 3.5); c.fillStyle = INK; c.font = '700 22px sans-serif'; c.textAlign = 'center'; c.fillText('DOKAN', 0, -142);
    c.beginPath(); c.rect(-84, -82, 168, 54); P(c, '#a0d4ea', 3);
    [-60, -20, 20, 60].forEach((x, i) => { ell(c, x, -42, 12, 12, ['#d94f4f', '#f2c14e', '#58b368', '#3f7fd9'][i], 2.5); });
    c.beginPath(); c.rect(-90, -28, 180, 28); P(c, '#8a5a34', 3.5);
  } },
  { id: 'palace', name: 'Palace (rajbari)', w: 420, h: 330, draw(c, t) {
    c.beginPath(); c.rect(-170, -110, 340, 110); P(c, '#f6ead0');
    [-170, 170].forEach(x => { c.beginPath(); c.rect(x - 24, -170, 48, 170); P(c, '#f6ead0'); c.beginPath(); c.arc(x, -170, 24, Math.PI, 0); P(c, '#e0a63c'); c.beginPath(); c.moveTo(x, -194); c.lineTo(x, -214); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); win(c, x - 9, -150, 18, 30, true); });
    c.beginPath(); c.rect(-70, -200, 140, 100); P(c, '#f6ead0'); c.beginPath(); c.arc(0, -200, 70, Math.PI, 0); P(c, '#e0a63c'); c.beginPath(); c.arc(0, -200, 40, Math.PI, 0); P(c, '#f6ead0', 3);
    c.beginPath(); c.moveTo(0, -270); c.lineTo(0, -310); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); ell(c, 0, -316, 8, 8, '#d92f2f', 3);
    for (let i = 0; i < 5; i++) { const x = -110 + i * 55; c.beginPath(); c.moveTo(x - 16, 0); c.lineTo(x - 16, -78); c.quadraticCurveTo(x, -104, x + 16, -78); c.lineTo(x + 16, 0); c.closePath(); P(c, i === 2 ? '#7a3b2e' : '#8fd0e8', 3); }
  } },
  { id: 'treehouse', name: 'Tree house', w: 300, h: 380, draw(c, t) {
    c.beginPath(); c.moveTo(-26, 0); c.quadraticCurveTo(-18, -150, -34, -240); c.lineTo(34, -240); c.quadraticCurveTo(18, -150, 26, 0); c.closePath(); P(c, '#8a5a34');
    [[0, -290, 110], [-80, -250, 70], [80, -250, 70], [-40, -340, 70], [50, -340, 66]].forEach(p => { c.beginPath(); c.arc(p[0], p[1], p[2], 0, 7); P(c, '#3f9a3f'); });
    c.beginPath(); c.rect(-70, -250, 140, 70); P(c, '#d9a066'); c.beginPath(); c.moveTo(-84, -250); c.lineTo(0, -310); c.lineTo(84, -250); c.closePath(); P(c, '#a8451c');
    door(c, -12, -230, 26, 50, '#6b4423'); win(c, 28, -238, 26, 26, true); win(c, -58, -238, 26, 26, false);
    c.beginPath(); c.moveTo(-8, -180); c.lineTo(-30, 0); c.moveTo(14, -180); c.lineTo(-8, 0); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); [-150, -110, -70, -30].forEach(y => { c.beginPath(); c.moveTo(-10 - (y + 180) * -.14 * -1, y); c.lineTo(12 - (y + 180) * -.14 * -1, y); c.stroke(); });
  } }
);

/* ---- Riders (face right; wheels spin and legs pedal with the scene time) ---- */
PROPS.push(
  { id: 'cyclist', name: 'Cyclist (boy on bicycle)', w: 200, h: 200, draw(c, t) {
    const a = (t || 0) * 7, hip = [-20, -100], sh = [10, -152], bar = [42, -92];
    const ped = k => [8 + Math.cos(a + k * Math.PI) * 20, -36 + Math.sin(a + k * Math.PI) * 20];
    const leg = (k, pc, sc) => { const f = ped(k), kn = ik2(hip[0], hip[1], f[0], f[1], 54, 54, 1); limb2(c, hip, kn, f, 15, pc); c.beginPath(); rr(c, f[0] - 6, f[1] - 4, 24, 9, 4); P(c, sc, 3); };
    leg(1, '#1f2430', '#222');
    wheel(c, -60, -36, 36, -a * 1.2); wheel(c, 60, -36, 36, -a * 1.2);
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-60, -36); c.lineTo(-14, -76); c.lineTo(36, -76); c.lineTo(60, -36); c.moveTo(-14, -76); c.lineTo(8, -36); c.lineTo(-60, -36); c.moveTo(36, -76); c.lineTo(42, -96); c.moveTo(34, -96); c.lineTo(54, -96); c.stroke();
    c.strokeStyle = '#e8453c'; c.lineWidth = 4; c.beginPath(); c.moveTo(-60, -36); c.lineTo(-14, -76); c.lineTo(36, -76); c.lineTo(60, -36); c.stroke(); c.lineCap = 'butt';
    c.beginPath(); rr(c, -34, -92, 26, 9, 4); P(c, '#2b2f3a', 3);
    leg(0, '#2b3350', '#222');
    c.beginPath(); c.moveTo(hip[0] - 14, hip[1] + 4); c.lineTo(hip[0] + 12, hip[1] + 6); c.lineTo(sh[0] + 16, sh[1] + 6); c.lineTo(sh[0] - 12, sh[1] - 2); c.closePath(); P(c, '#3f7fd9', 4);
    limb2(c, [sh[0] + 4, sh[1] + 8], [(sh[0] + bar[0]) / 2 + 4, -118], bar, 12, '#3f7fd9');
    c.beginPath(); c.arc(bar[0], bar[1], 7, 0, 7); P(c, '#d89b6c', 3);
    c.beginPath(); c.moveTo(sh[0] - 2, sh[1]); c.lineTo(sh[0] + 14, sh[1] - 12); c.lineWidth = 12; c.strokeStyle = INK; c.stroke();
    ell(c, sh[0] + 22, sh[1] - 34, 25, 27, '#d89b6c', 4);
    c.beginPath(); c.ellipse(sh[0] + 16, sh[1] - 44, 26, 20, -.25, Math.PI, 0); P(c, '#16100c', 4);
    ell(c, sh[0] + 33, sh[1] - 34, 4, 5, '#fff', 2); c.fillStyle = INK; c.beginPath(); c.arc(sh[0] + 35, sh[1] - 34, 2.4, 0, 7); c.fill();
    c.beginPath(); c.arc(sh[0] + 30, sh[1] - 22, 9, .15, 1.4); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
  } },
  { id: 'bikerider', name: 'Motorbike rider', w: 230, h: 210, draw(c, t) {
    const a = (t || 0) * 14, sh = (Math.sin((t || 0) * 38) * 1.2), seat = [-20, -102];
    c.save(); c.translate(0, sh);
    wheel(c, -74, -34, 34, -a); wheel(c, 74, -34, 34, -a);
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(74, -34); c.lineTo(52, -98); c.lineTo(66, -110); c.stroke(); c.lineCap = 'butt';
    c.beginPath(); c.moveTo(-74, -34); c.lineTo(-30, -66); c.lineTo(30, -56); c.lineTo(60, -34); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-90, -70); c.lineTo(-34, -92); c.lineTo(-30, -66); c.lineTo(-84, -52); c.closePath(); P(c, '#b3261e', 4);
    c.beginPath(); c.moveTo(-26, -84); c.quadraticCurveTo(10, -122, 54, -104); c.lineTo(56, -76); c.lineTo(-22, -64); c.closePath(); P(c, '#d92f2f', 4);
    c.beginPath(); rr(c, -44, -102, 52, 13, 6); P(c, '#2b2f3a', 3);
    c.beginPath(); rr(c, -10, -66, 52, 32, 8); P(c, '#6b7280', 4);
    c.beginPath(); rr(c, -112, -50, 52, 9, 4); P(c, '#9aa1ab', 3);
    c.beginPath(); c.moveTo(60, -118); c.lineTo(86, -108); c.lineTo(80, -94); c.lineTo(62, -98); c.closePath(); P(c, '#fff3b0', 3);
    const foot = [18, -42], kn = ik2(seat[0], seat[1] + 2, foot[0], foot[1], 54, 52, 1);
    limb2(c, [seat[0], seat[1] + 2], kn, foot, 17, '#2b3350'); c.beginPath(); rr(c, foot[0] - 8, foot[1] - 5, 26, 11, 5); P(c, '#222', 3);
    c.beginPath(); c.moveTo(seat[0] - 14, seat[1] + 2); c.lineTo(seat[0] + 14, seat[1] + 4); c.lineTo(seat[0] + 22, seat[1] - 52); c.lineTo(seat[0] - 8, seat[1] - 56); c.closePath(); P(c, '#f2c14e', 4);
    const s2 = [seat[0] + 8, seat[1] - 46], bar = [66, -110], el = ik2(s2[0], s2[1], bar[0], bar[1], 40, 40, -1);
    limb2(c, s2, el, bar, 12, '#f2c14e'); c.beginPath(); c.arc(bar[0], bar[1], 7, 0, 7); P(c, '#d89b6c', 3);
    ell(c, seat[0] + 14, seat[1] - 86, 24, 26, '#d89b6c', 4);
    c.beginPath(); c.ellipse(seat[0] + 12, seat[1] - 92, 30, 28, 0, Math.PI * .95, Math.PI * 2.05); c.lineTo(seat[0] + 36, seat[1] - 78); c.lineTo(seat[0] - 14, seat[1] - 74); c.closePath(); P(c, '#d92f2f', 4);
    c.beginPath(); rr(c, seat[0] + 22, seat[1] - 98, 20, 11, 5); P(c, '#9ad4f0', 3);
    c.restore();
  } }
);

/* ---- Bikes without a rider (used by the "Ride" actions; wheels spin with the time they get) ---- */
PROPS.push(
  { id: 'bicycle', name: 'Bicycle (spinning wheels)', w: 190, h: 120, draw(c, t) {
    const a = (t || 0) * 7;
    wheel(c, -60, -36, 36, -a * 1.2); wheel(c, 60, -36, 36, -a * 1.2);
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 7; c.beginPath(); c.moveTo(-60, -36); c.lineTo(-14, -76); c.lineTo(36, -76); c.lineTo(60, -36); c.moveTo(-14, -76); c.lineTo(8, -36); c.lineTo(-60, -36); c.moveTo(36, -76); c.lineTo(42, -96); c.moveTo(34, -96); c.lineTo(54, -96); c.stroke();
    c.strokeStyle = '#e8453c'; c.lineWidth = 4; c.beginPath(); c.moveTo(-60, -36); c.lineTo(-14, -76); c.lineTo(36, -76); c.lineTo(60, -36); c.stroke(); c.lineCap = 'butt';
    c.beginPath(); rr(c, -34, -92, 26, 9, 4); P(c, '#2b2f3a', 3);
    const px = 8 + Math.cos(a) * 20, py = -36 + Math.sin(a) * 20; c.beginPath(); rr(c, px - 6, py - 4, 22, 8, 3); P(c, '#555', 3);
  } },
  { id: 'motorbike', name: 'Motorbike (spinning wheels)', w: 230, h: 130, draw(c, t) {
    const a = (t || 0) * 14, sh = Math.sin((t || 0) * 38) * 1.2;
    c.save(); c.translate(0, sh);
    wheel(c, -74, -34, 34, -a); wheel(c, 74, -34, 34, -a);
    c.lineCap = 'round'; c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.moveTo(74, -34); c.lineTo(52, -98); c.lineTo(66, -110); c.stroke(); c.lineCap = 'butt';
    c.beginPath(); c.moveTo(-74, -34); c.lineTo(-30, -66); c.lineTo(30, -56); c.lineTo(60, -34); c.lineWidth = 8; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(-26, -84); c.quadraticCurveTo(10, -122, 54, -104); c.lineTo(56, -76); c.lineTo(-22, -64); c.closePath(); P(c, '#d92f2f', 4);
    c.beginPath(); rr(c, -44, -102, 52, 13, 6); P(c, '#2b2f3a', 3);
    c.beginPath(); rr(c, -10, -66, 52, 32, 8); P(c, '#6b7280', 4);
    c.beginPath(); c.moveTo(60, -118); c.lineTo(86, -108); c.lineTo(80, -94); c.lineTo(62, -98); c.closePath(); P(c, '#fff3b0', 3);
    c.restore();
  } }
);
