// Builds the UAT kit: each lesson's download exactly as the site's Download button makes it
// with the starter code (same zip writer, same lesson data), plus a lesson 10 share link that
// carries code and a painting. Run: node tools/make-uat-kit.mjs
import fs from 'node:fs';
import { LESSONS, TEST_MOD } from '../site/lessons/lessons.js';
import { makeZip } from '../site/js/zip.js';
import { paintingFiles } from '../site/js/painter-core.js';
import { makeShareData } from '../site/js/share.js';

const out = new URL('../docs/uat/', import.meta.url);
const PREVIEW = 'https://pr-1.minecraft-mod-learning.pages.dev';

// A sample painting for lesson 10: the diamond repainted as a yellow smiley (original art).
const Y = '#ffd83d';
const K = '#000000';
const O = '#b8860b';
const SMILEY = [
  '................',
  '.....OOOOOO.....',
  '...OOYYYYYYOO...',
  '..OYYYYYYYYYYO..',
  '..OYYYYYYYYYYO..',
  '.OYYYKKYYKKYYYO.',
  '.OYYYKKYYKKYYYO.',
  '.OYYYYYYYYYYYYO.',
  '.OYYYYYYYYYYYYO.',
  '.OYYKYYYYYYKYYO.',
  '..OYYKYYYYKYYO..',
  '..OYYYKKKKYYYO..',
  '...OOYYYYYYOO...',
  '.....OOOOOO.....',
  '................',
  '................',
];
const smiley = SMILEY.join('').split('').map((c) => ({ Y, K, O }[c] || null));

const names = [];
for (const L of LESSONS) {
  const files = [];
  for (const f of L.files) {
    if (f.editable) files.push({ path: f.path, data: f.starter });
    else if (f.base64) files.push({ path: f.path, data: Buffer.from(f.base64, 'base64') });
  }
  if (L.painter) files.push(...paintingFiles({ 'item/diamond': smiley }));
  const name = 'lesson' + L.n + '-' + L.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.zip';
  fs.writeFileSync(new URL(name, out), makeZip(files));
  names.push(name);
}

const code = LESSONS[9].files.find((f) => f.editable).starter.replace("['minecraft:diamond']", "['minecraft:diamond', 'minecraft:apple']");
fs.writeFileSync(new URL('test-mod.zip', out), makeZip([{ path: TEST_MOD.path, data: TEST_MOD.code }]));
const share = await makeShareData({ lesson: 10, code, texture: 'item/diamond', painting: smiley });
const link = PREVIEW + '/lessons/10.html#s=' + share.data;
fs.writeFileSync(new URL('share-link.txt', out), link + '\n');
console.log(names.join('\n'));
console.log(link);
