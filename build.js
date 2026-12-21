// Golpo Studio build script.   Run:  node build.js
// Makes two files next to this script:
//   index.html           multi-file version (open directly in a browser; loads src/ files)
//   Golpo Studio.html    everything in ONE file (share it, upload it, open it offline)
const fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, f), 'utf8');
const ls = d => fs.readdirSync(path.join(__dirname, d)).filter(f => f.endsWith('.js') && !f.startsWith('_')).sort();

const js = ls('src/js').map(f => 'src/js/' + f);
const data = ls('src/data').map(f => 'src/data/' + f);   // characters, props, backgrounds: loaded after the drawing helpers
let at = 0; js.forEach((f, i) => { if (path.basename(f) < '04') at = i + 1; });
const order = [...js.slice(0, at), ...data, ...js.slice(at)];

const head = R('src/html/head.html'), body = R('src/html/body.html'), css = R('src/css/style.css');

// 1) one single file
const one = '<!-- Golpo Studio -->\n' + head + '<style>\n' + css + '\n</style>\n' + body + '<script src="env.js"></script>\n<script>\n' + order.map(f => R(f)).join('\n') + '\n</script>\n';
fs.writeFileSync(path.join(__dirname, 'Golpo Studio.html'), one);

// 2) multi-file page for working on the code
const dev = '<!-- Golpo Studio (multi-file). Run "node build.js" after adding a NEW .js file. Editing existing files needs no build. -->\n' + head +
  '<link rel="stylesheet" href="src/css/style.css">\n' + body + '<script src="env.js"></script>\n' + order.map(f => '<script src="' + f + '"></script>').join('\n') + '\n';
fs.writeFileSync(path.join(__dirname, 'index.html'), dev);
console.log('Built index.html and "Golpo Studio.html" (' + (one.length / 1e6).toFixed(2) + ' MB) from ' + order.length + ' script files.');
