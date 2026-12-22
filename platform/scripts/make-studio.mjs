// Builds the studio and writes platform/studio-upload/index.html (works on Windows, Mac and Linux).
// Then upload that file in the Firebase console: Storage > Create folder "studio" > Upload file > index.html
import { execSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
execSync('node build.js', { cwd: root, stdio: 'inherit' });
const html = readFileSync(join(root, 'Golpo Studio.html'), 'utf8').replace('<script src="env.js"></script>', '');
const out = join(root, 'platform', 'studio-upload');
mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), '<!DOCTYPE html>\n' + html);
console.log('Done: ' + join(out, 'index.html') + ' (' + (html.length / 1048576).toFixed(1) + ' MB)');
