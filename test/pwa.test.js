// The installable app caches its files for offline use. Every file the page
// loads must be in the service worker's list, or it won't open offline.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('service worker caches every file the page and manifest load', () => {
  const sw = read('sw.js');
  const list = sw.match(/const FILES = \[([\s\S]*?)\];/)[1];
  const cached = new Set([...list.matchAll(/'([^']+)'/g)].map((m) => m[1]));
  const html = read('index.html');
  const used = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !/^(https?:|#|data:)/.test(u));
  const manifest = JSON.parse(read('manifest.webmanifest'));
  for (const icon of manifest.icons) used.push(icon.src);
  for (const u of used) assert.ok(cached.has(u), `${u} is missing from sw.js FILES`);
  for (const f of cached) if (f !== './') assert.ok(fs.existsSync(path.join(root, f)), `${f} in sw.js does not exist`);
});
