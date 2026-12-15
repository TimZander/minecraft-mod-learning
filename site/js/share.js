// Share links (ADR 0010): the learner's work, as JSON, compressed with the browser's own
// deflate, in base64url after "#s=". The part after "#" never goes to the server.
// Everything read from a link is untrusted: it is checked here, and the page only ever puts
// it into the editor as text.

export const LINK_LIMIT = 16000; // characters after "#s=" (design.md, open question 1)
export const DATA_LIMIT = 64000; // characters of decompressed JSON

function toBase64Url(bytes) {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function fromBase64Url(text) {
  if (!/^[A-Za-z0-9_-]+$/.test(text) || text.length % 4 === 1) return null;
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((text.length + 3) % 4);
  try {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  } catch (e) {
    return null;
  }
}

async function deflate(text) {
  const stream = new Blob([new TextEncoder().encode(text)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

// Inflates, but gives up as soon as the text passes `limit` characters, so a small link
// can't make the page unpack megabytes. Returns the text, 'too-big' or null (broken).
async function inflateLimited(bytes, limit) {
  const ds = new DecompressionStream('deflate-raw');
  const reader = new Blob([bytes]).stream().pipeThrough(ds).getReader();
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
      if (text.length > limit) {
        reader.cancel().catch(() => {});
        return 'too-big';
      }
    }
    text += decoder.decode();
  } catch (e) {
    return null;
  }
  return text.length > limit ? 'too-big' : text;
}

// work: { lesson, code, texture?, painting? }. Returns { ok: true, data } or
// { ok: false, reason: 'too-big' } when the link would pass LINK_LIMIT.
export async function makeShareData(work) {
  const obj = { v: 2, lesson: work.lesson, code: work.code };
  if (work.texture) obj.texture = work.texture;
  if (work.texture && work.painting) obj.painting = work.painting;
  const data = toBase64Url(await deflate(JSON.stringify(obj)));
  if (data.length > LINK_LIMIT) return { ok: false, reason: 'too-big' };
  return { ok: true, data };
}

import { oldToNew } from './numbering.js';

const COLOUR = /^#[0-9a-f]{6}$/;
const isPainting = (p) =>
  Array.isArray(p) && p.length === 256 && p.every((c) => c === null || (typeof c === 'string' && COLOUR.test(c)));

// data: the text after "#s=". expect: { lesson, lessons: [n], textures: ['item/diamond', ...] }.
// Returns { ok: true, work } or { ok: false, reason }; a link for another lesson the site has
// gives { ok: false, reason: 'wrong-lesson', lesson }. Version 1 links (made before lessons 2-7
// became 5-10) are read with their lessons' new numbers.
export async function readShareData(data, expect) {
  if (typeof data !== 'string' || data.length === 0) return { ok: false, reason: 'broken' };
  if (data.length > LINK_LIMIT) return { ok: false, reason: 'too-long' };
  const bytes = fromBase64Url(data);
  if (!bytes) return { ok: false, reason: 'broken' };
  const text = await inflateLimited(bytes, DATA_LIMIT);
  if (text === 'too-big') return { ok: false, reason: 'too-big' };
  if (text === null) return { ok: false, reason: 'broken' };
  let obj;
  try {
    obj = JSON.parse(text);
  } catch (e) {
    return { ok: false, reason: 'broken' };
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj) || (obj.v !== 1 && obj.v !== 2)) return { ok: false, reason: 'broken' };
  if (typeof obj.code !== 'string' || !Number.isInteger(obj.lesson)) return { ok: false, reason: 'broken' };
  const lesson = obj.v === 1 ? oldToNew(obj.lesson) : obj.lesson;
  if (lesson === null || !(expect.lessons || []).includes(lesson)) return { ok: false, reason: 'broken' };
  if (lesson !== expect.lesson) return { ok: false, reason: 'wrong-lesson', lesson };
  const work = { lesson, code: obj.code };
  if ('texture' in obj) {
    if (!(expect.textures || []).includes(obj.texture)) return { ok: false, reason: 'broken' };
    work.texture = obj.texture;
  }
  if ('painting' in obj) {
    if (!work.texture || !isPainting(obj.painting)) return { ok: false, reason: 'broken' };
    work.painting = obj.painting.slice();
  }
  return { ok: true, work };
}

// Review links (share-links, "All changed lessons can be shared for review"): every changed
// lesson's code and the done marks, after "#r=" on review.html. Never his name or paintings.
// review: { code: { "<n>": text }, done: [n] }. Returns { ok: true, data } or
// { ok: false, reason: 'nothing' | 'too-big' }.
export async function makeReviewData(review) {
  const code = {};
  for (const [n, text] of Object.entries(review.code || {})) if (typeof text === 'string') code[n] = text;
  if (Object.keys(code).length === 0) return { ok: false, reason: 'nothing' };
  const obj = { v: 2, kind: 'review', code, done: (review.done || []).slice() };
  const data = toBase64Url(await deflate(JSON.stringify(obj)));
  if (data.length > LINK_LIMIT) return { ok: false, reason: 'too-big' };
  return { ok: true, data };
}

// data: the text after "#r=". expect: { lessons: [n] }. Returns { ok: true, review } or
// { ok: false, reason }.
export async function readReviewData(data, expect) {
  if (typeof data !== 'string' || data.length === 0) return { ok: false, reason: 'empty' };
  if (data.length > LINK_LIMIT) return { ok: false, reason: 'too-long' };
  const bytes = fromBase64Url(data);
  if (!bytes) return { ok: false, reason: 'broken' };
  const text = await inflateLimited(bytes, DATA_LIMIT);
  if (text === 'too-big') return { ok: false, reason: 'too-big' };
  if (text === null) return { ok: false, reason: 'broken' };
  let obj;
  try {
    obj = JSON.parse(text);
  } catch (e) {
    return { ok: false, reason: 'broken' };
  }
  const isObj = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
  if (!isObj(obj) || (obj.v !== 1 && obj.v !== 2) || obj.kind !== 'review' || !isObj(obj.code) || !Array.isArray(obj.done)) {
    return { ok: false, reason: 'broken' };
  }
  // Version 1 (before lessons 2-7 became 5-10): read with the new numbers.
  const map = (n) => (obj.v === 1 ? oldToNew(n) : n);
  const code = {};
  for (const key of Object.keys(obj.code)) {
    const n = /^[1-9][0-9]*$/.test(key) ? map(Number(key)) : null;
    if (n === null || !expect.lessons.includes(n)) return { ok: false, reason: 'broken' };
    if (typeof obj.code[key] !== 'string') return { ok: false, reason: 'broken' };
    code[n] = obj.code[key];
  }
  if (Object.keys(code).length === 0) return { ok: false, reason: 'broken' };
  const done = [];
  for (const old of obj.done) {
    const n = Number.isInteger(old) ? map(old) : null;
    if (n === null || !expect.lessons.includes(n)) return { ok: false, reason: 'broken' };
    if (!done.includes(n)) done.push(n);
  }
  return { ok: true, review: { code, done } };
}
