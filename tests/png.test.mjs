// texture-painter: "Painting goes into the download", "Paintings are kept"; lessons: lesson 3's texture.
import test from 'node:test';
import assert from 'node:assert/strict';
import { encodePng, isKept, paintingFiles, TEXTURE_CHOICES } from '../site/js/painter-core.js';
import { readPng } from './helpers.mjs';

const blank = () => new Array(256).fill(null);

test('a painting becomes a 16x16 RGBA PNG with the same pixels', () => {
  const p = blank();
  p[0] = '#ff0000';
  p[17] = '#00ff00';
  p[255] = '#0000ff';
  const png = readPng(encodePng(p));
  assert.equal(png.width, 16);
  assert.equal(png.height, 16);
  assert.equal(png.depth, 8);
  assert.equal(png.colour, 6);
  assert.deepEqual(png.pixels[0], [255, 0, 0, 255]);
  assert.deepEqual(png.pixels[17], [0, 255, 0, 255]);
  assert.deepEqual(png.pixels[255], [0, 0, 255, 255]);
  assert.deepEqual(png.pixels[1], [0, 0, 0, 0], 'see-through');
});

test('a painting is kept only when a cell has a colour', () => {
  assert.equal(isKept(blank()), false);
  const p = blank();
  p[5] = '#123456';
  assert.equal(isKept(p), true);
});

test('download holds every kept painting at its vanilla path, and nothing for the others', () => {
  const diamond = blank();
  diamond[0] = '#ffffff';
  const dirt = blank();
  dirt[3] = '#5a3a1a';
  const files = paintingFiles({ 'item/diamond': diamond, 'block/dirt': dirt, 'item/apple': blank() });
  assert.deepEqual(files.map((f) => f.path).sort(), [
    'kubejs/assets/minecraft/textures/block/dirt.png',
    'kubejs/assets/minecraft/textures/item/diamond.png',
  ]);
  assert.deepEqual(readPng(files.find((f) => f.path.endsWith('diamond.png')).data).pixels[0], [255, 255, 255, 255]);
});

test('paintings for names that are not choices are ignored', () => {
  const p = blank();
  p[0] = '#ffffff';
  assert.deepEqual(paintingFiles({ '../../evil': p, 'item/nope': p }), []);
});

test('every texture choice is an item or block path checked against Minecraft 1.21.1', () => {
  // The list in painter-core.js was checked against the 1.21.1 client assets (see its comment).
  assert.ok(TEXTURE_CHOICES.length >= 8);
  for (const c of TEXTURE_CHOICES) {
    assert.match(c.texture, /^(item|block)\/[a-z_]+$/);
    assert.match(c.id, /^minecraft:[a-z_]+$/);
    assert.ok(c.name.length > 0);
  }
  assert.ok(TEXTURE_CHOICES.some((c) => c.texture === 'item/diamond'));
});
