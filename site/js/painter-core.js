// The pixel painter's non-visual part: which vanilla textures can be repainted, which
// paintings are kept, and turning a painting into a PNG file for the zip.
import { crc32 } from './zip.js';

// Vanilla items and blocks the lesson offers. Each texture path was checked against the
// Minecraft 1.21.1 client assets (InventivetalentDev/minecraft-assets, branch 1.21.1, commit of
// 2024-08-14): assets/minecraft/textures/<texture>.png exists, and the item or block model uses
// exactly that one texture (items: item/generated or item/handheld with layer0; blocks:
// block/cube_all with all), so one 16x16 picture repaints the whole thing.
// A painting replaces it through KubeJS, which loads kubejs/assets/<namespace>/... as a
// resource pack for any namespace, minecraft included (KubeJS 2101.7.2,
// KubeFileResourcePack.getGenerated and KubeJSPaths.ASSETS).
export const TEXTURE_CHOICES = [
  { texture: 'item/diamond', id: 'minecraft:diamond', name: 'Diamond' },
  { texture: 'item/apple', id: 'minecraft:apple', name: 'Apple' },
  { texture: 'item/emerald', id: 'minecraft:emerald', name: 'Emerald' },
  { texture: 'item/stick', id: 'minecraft:stick', name: 'Stick' },
  { texture: 'item/bread', id: 'minecraft:bread', name: 'Bread' },
  { texture: 'item/golden_apple', id: 'minecraft:golden_apple', name: 'Golden apple' },
  { texture: 'item/carrot', id: 'minecraft:carrot', name: 'Carrot' },
  { texture: 'item/cookie', id: 'minecraft:cookie', name: 'Cookie' },
  { texture: 'block/dirt', id: 'minecraft:dirt', name: 'Dirt' },
  { texture: 'block/stone', id: 'minecraft:stone', name: 'Stone' },
  { texture: 'block/cobblestone', id: 'minecraft:cobblestone', name: 'Cobblestone' },
  { texture: 'block/oak_planks', id: 'minecraft:oak_planks', name: 'Oak planks' },
  { texture: 'block/sand', id: 'minecraft:sand', name: 'Sand' },
  { texture: 'block/bricks', id: 'minecraft:bricks', name: 'Bricks' },
  { texture: 'block/diamond_block', id: 'minecraft:diamond_block', name: 'Block of diamond' },
  { texture: 'block/gold_block', id: 'minecraft:gold_block', name: 'Block of gold' },
];

export const SIZE = 16;
export const COLOUR = /^#[0-9a-f]{6}$/;

export const blankPainting = () => new Array(SIZE * SIZE).fill(null);

// A painting is kept once one cell has a colour. An all see-through grid is not kept: as a
// texture it would make the vanilla item invisible.
export const isKept = (painting) => Array.isArray(painting) && painting.some((c) => c !== null);

export const isPainting = (p) =>
  Array.isArray(p) && p.length === SIZE * SIZE && p.every((c) => c === null || (typeof c === 'string' && COLOUR.test(c)));

function adler32(bytes) {
  let a = 1;
  let b = 0;
  for (let i = 0; i < bytes.length; i++) {
    a = (a + bytes[i]) % 65521;
    b = (b + a) % 65521;
  }
  return ((b << 16) | a) >>> 0;
}

// zlib stream made of "stored" deflate blocks: no compression, which is fine for 1 KB.
function zlibStored(data) {
  const blocks = Math.max(1, Math.ceil(data.length / 65535));
  const out = new Uint8Array(2 + data.length + blocks * 5 + 4);
  let p = 0;
  out[p++] = 0x78;
  out[p++] = 0x01;
  for (let b = 0; b < blocks; b++) {
    const chunk = data.subarray(b * 65535, Math.min(data.length, (b + 1) * 65535));
    out[p++] = b === blocks - 1 ? 1 : 0;
    out[p++] = chunk.length & 0xff;
    out[p++] = chunk.length >>> 8;
    out[p++] = ~chunk.length & 0xff;
    out[p++] = (~chunk.length >>> 8) & 0xff;
    out.set(chunk, p);
    p += chunk.length;
  }
  const ad = adler32(data);
  out[p++] = ad >>> 24;
  out[p++] = (ad >>> 16) & 0xff;
  out[p++] = (ad >>> 8) & 0xff;
  out[p++] = ad & 0xff;
  return out;
}

function chunk(type, data) {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i++) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

// painting: 256 entries, null (see-through) or '#rrggbb', row by row from the top left.
// Returns the bytes of a 16x16 RGBA PNG.
export function encodePng(painting) {
  const raw = new Uint8Array(SIZE * (SIZE * 4 + 1));
  for (let y = 0; y < SIZE; y++) {
    const row = y * (SIZE * 4 + 1);
    raw[row] = 0; // filter: none
    for (let x = 0; x < SIZE; x++) {
      const c = painting[y * SIZE + x];
      const o = row + 1 + x * 4;
      if (c) {
        raw[o] = parseInt(c.slice(1, 3), 16);
        raw[o + 1] = parseInt(c.slice(3, 5), 16);
        raw[o + 2] = parseInt(c.slice(5, 7), 16);
        raw[o + 3] = 255;
      }
    }
  }
  const ihdr = new Uint8Array(13);
  const v = new DataView(ihdr.buffer);
  v.setUint32(0, SIZE);
  v.setUint32(4, SIZE);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlibStored(raw)),
    chunk('IEND', new Uint8Array(0)),
  ];
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let p = 0;
  for (const part of parts) { out.set(part, p); p += part.length; }
  return out;
}

// paintings: { 'item/diamond': [...256], ... }. Returns zip entries for the kept ones.
export function paintingFiles(paintings) {
  const files = [];
  for (const choice of TEXTURE_CHOICES) {
    const p = paintings[choice.texture];
    if (isPainting(p) && isKept(p)) {
      files.push({ path: 'kubejs/assets/minecraft/textures/' + choice.texture + '.png', data: encodePng(p) });
    }
  }
  return files;
}

// The textures a lesson's share links may carry: only the painter lesson offers any.
export const shareTextures = (lesson) => (lesson && lesson.painter ? TEXTURE_CHOICES.map((c) => c.texture) : []);
