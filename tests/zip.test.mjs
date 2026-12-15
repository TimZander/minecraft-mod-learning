// script-editor: "Download gives files in the right folders", "Downloaded code is the code in the box",
// "Download works without a server".
import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { makeZip, crc32 } from '../site/js/zip.js';
import { readZip } from './helpers.mjs';

test('crc32 matches zlib', () => {
  const data = new TextEncoder().encode('Hello, Minecraft!');
  assert.equal(crc32(data), zlib.crc32(data));
  assert.equal(crc32(new Uint8Array(0)), 0);
});

test('zip holds every file at its path, with the same bytes and CRC', () => {
  const png = new Uint8Array([137, 80, 78, 71, 0, 1, 2, 255]);
  const zip = makeZip([
    { path: 'kubejs/startup_scripts/lesson3_ruby.js', data: "event.create('ruby') // ünïcode" },
    { path: 'kubejs/assets/kubejs/textures/item/ruby.png', data: png },
  ]);
  const files = readZip(zip);
  assert.deepEqual(files.map((f) => f.name), [
    'kubejs/startup_scripts/lesson3_ruby.js',
    'kubejs/assets/kubejs/textures/item/ruby.png',
  ]);
  assert.equal(Buffer.from(files[0].data).toString('utf8'), "event.create('ruby') // ünïcode");
  assert.deepEqual(new Uint8Array(files[1].data), png);
  for (const f of files) {
    assert.equal(f.method, 0, 'stored, not compressed');
    assert.equal(f.crc, zlib.crc32(f.data));
  }
});

test('zip with no files is still a valid empty archive', () => {
  assert.deepEqual(readZip(makeZip([])), []);
});
