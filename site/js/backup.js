// The backup file (work-backup): all of the learner's saved work as one JSON file, and loading
// it back. A backup file is untrusted: it is checked in full before anything is written, and
// code and the name are only ever stored as text.
// File: { kind: 'mod-lessons-backup', v: 2 (1: before lessons 2-7 became 5-10), code: { "<n>": text }, done: [n], paintings:
// { "<texture>": [256 cells] }, name?: text }.
import { COLOUR } from './painter-core.js';
import { oldToNew } from './numbering.js';

export const BACKUP_LIMIT = 1000000; // characters in the file
const NAME_LIMIT = 40;
const KIND = 'mod-lessons-backup';

const isPlainObject = (o) => o !== null && typeof o === 'object' && !Array.isArray(o);
const isKeptPainting = (p) =>
  Array.isArray(p) && p.length === 256 && p.every((c) => c === null || (typeof c === 'string' && COLOUR.test(c))) &&
  p.some((c) => c !== null);

// The keys that hold work. "mml:paint-last" (the choice last on screen) isn't work.
const isWorkKey = (k) => k.startsWith('mml:code:') || k.startsWith('mml:done:') || k.startsWith('mml:paint:') || k === 'mml:name';

// store: storage.js's store. rules: { lessons: [n], textures: ['item/diamond', ...] }.
// Returns { ok: true, text }, or { ok: false, reason: 'too-big', lesson } when the file would be
// over BACKUP_LIMIT (so it could never be loaded), naming the lesson with the most code.
export function makeBackup(store, rules) {
  const file = { kind: KIND, v: 2, code: {}, done: [], paintings: {} };
  for (const n of rules.lessons) {
    const code = store.get('mml:code:' + n);
    if (typeof code === 'string') file.code[n] = code;
    if (store.get('mml:done:' + n) === '1') file.done.push(n);
  }
  for (const t of rules.textures) {
    let p = null;
    try {
      p = JSON.parse(store.get('mml:paint:' + t));
    } catch (e) {
      p = null;
    }
    if (isKeptPainting(p)) file.paintings[t] = p;
  }
  const name = (store.get('mml:name') || '').trim();
  if (name) file.name = name;
  const text = JSON.stringify(file, null, 1);
  if (text.length > BACKUP_LIMIT) {
    const longest = Object.keys(file.code).reduce((a, b) => (file.code[b].length > file.code[a].length ? b : a));
    return { ok: false, reason: 'too-big', lesson: Number(longest) };
  }
  return { ok: true, text };
}

// text: the file's contents. Returns { ok: true, backup } or { ok: false }.
export function readBackup(text, rules) {
  const no = { ok: false };
  if (typeof text !== 'string' || text.length > BACKUP_LIMIT) return no;
  let obj;
  try {
    obj = JSON.parse(text);
  } catch (e) {
    return no;
  }
  if (!isPlainObject(obj) || obj.kind !== KIND || (obj.v !== 1 && obj.v !== 2)) return no;
  // Version 1 (before lessons 2-7 became 5-10): read with the new numbers.
  const map = (n) => (obj.v === 1 ? oldToNew(n) : n);
  if (!isPlainObject(obj.code) || !Array.isArray(obj.done) || !isPlainObject(obj.paintings)) return no;
  const lessonOf = (key) => {
    const n = /^[1-9][0-9]*$/.test(key) ? map(Number(key)) : null;
    return n !== null && rules.lessons.includes(n) ? n : null;
  };
  const backup = { code: new Map(), done: [], paintings: new Map(), name: null };
  for (const key of Object.keys(obj.code)) {
    const n = lessonOf(key);
    const code = obj.code[key];
    if (n === null || typeof code !== 'string') return no;
    backup.code.set(n, code);
  }
  for (const old of obj.done) {
    const n = Number.isInteger(old) ? map(old) : null;
    if (n === null || !rules.lessons.includes(n)) return no;
    if (!backup.done.includes(n)) backup.done.push(n);
  }
  for (const key of Object.keys(obj.paintings)) {
    if (!rules.textures.includes(key) || !isKeptPainting(obj.paintings[key])) return no;
    backup.paintings.set(key, obj.paintings[key].slice());
  }
  if ('name' in obj) {
    if (typeof obj.name !== 'string') return no;
    const name = obj.name.trim();
    if (!name || name.length > NAME_LIMIT) return no;
    backup.name = name;
  }
  return { ok: true, backup };
}

// Replaces all saved work with the backup's. If any write fails, what was written is removed
// and the earlier work put back. Returns true when the backup is in place.
export function applyBackup(store, backup) {
  const before = new Map();
  for (const k of store.keys()) if (isWorkKey(k)) before.set(k, store.get(k));
  const wanted = new Map();
  for (const [n, code] of backup.code) wanted.set('mml:code:' + n, code);
  for (const n of backup.done) wanted.set('mml:done:' + n, '1');
  for (const [t, p] of backup.paintings) wanted.set('mml:paint:' + t, JSON.stringify(p));
  if (backup.name) wanted.set('mml:name', backup.name);

  for (const k of before.keys()) store.remove(k);
  // Last, tell every other open page of the site to reload (a "storage" event). If that write
  // fails too, an old tab could write over the backup, so it counts as a failed load.
  wanted.set('mml:loaded', String(Date.now()));
  for (const [k, v] of wanted) {
    if (!store.set(k, v)) {
      for (const w of wanted.keys()) store.remove(w);
      for (const [b, old] of before) store.set(b, old);
      return false;
    }
  }
  return true;
}

// The computer's own date, not UTC.
export function backupFileName(date) {
  const pad = (x) => String(x).padStart(2, '0');
  return 'mod-lessons-backup-' + date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate()) + '.json';
}
