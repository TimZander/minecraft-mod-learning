// work-backup: "All work can be saved to a backup file", "A backup can be loaded after asking",
// "A backup that can't be saved leaves the old work", "A bad backup file changes nothing",
// "A backup's contents follow the site's rules".
import test from 'node:test';
import assert from 'node:assert/strict';
import { makeBackup, readBackup, applyBackup, backupFileName, BACKUP_LIMIT } from '../site/js/backup.js';

const RULES = { lessons: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], textures: ['item/diamond', 'block/dirt'] };

// A stand-in for storage.js's store: a Map, with an optional key that refuses to be written.
function fakeStore(entries = {}, { failOn = null } = {}) {
  const m = new Map(Object.entries(entries));
  return {
    map: m,
    get: (k) => (m.has(k) ? m.get(k) : null),
    set(k, v) {
      if (failOn && failOn(k)) return false;
      m.set(k, String(v));
      return true;
    },
    remove: (k) => { m.delete(k); },
    keys: () => [...m.keys()],
  };
}

const painting = () => {
  const p = new Array(256).fill(null);
  p[3] = '#ff0000';
  return p;
};
const backupText = (obj) => JSON.stringify({ kind: 'mod-lessons-backup', v: 2, code: {}, done: [], paintings: {}, ...obj });
const work = (store) => Object.fromEntries([...store.map].filter(([k]) => k !== 'mml:loaded'));

test('the backup limit is the one the spec states', () => {
  assert.equal(BACKUP_LIMIT, 1000000);
});

test('round trip: code, done marks, paintings and name come back into an empty browser', () => {
  const from = fakeStore({
    'mml:code:1': "PlayerEvents.loggedIn(e => e.player.tell('Hi <b>'))",
    'mml:code:4': '// wand',
    'mml:done:1': '1',
    'mml:paint:item/diamond': JSON.stringify(painting()),
    'mml:paint-last': 'item/diamond',
    'mml:name': 'Alex',
  });
  const made = makeBackup(from, RULES);
  assert.equal(made.ok, true);
  const read = readBackup(made.text, RULES);
  assert.equal(read.ok, true);
  const to = fakeStore();
  assert.equal(applyBackup(to, read.backup), true);
  const expected = { ...Object.fromEntries(from.map) };
  delete expected['mml:paint-last'];
  assert.deepEqual(work(to), expected);
  assert.ok(to.get('mml:loaded'), 'other pages are told a backup was loaded');
});

test('a backup with nothing saved loads as all starter code', () => {
  const read = readBackup(makeBackup(fakeStore(), RULES).text, RULES);
  assert.equal(read.ok, true);
  const to = fakeStore({ 'mml:code:2': 'mine', 'mml:done:2': '1' });
  applyBackup(to, read.backup);
  assert.deepEqual(work(to), {});
});

test('loading replaces: work the backup lacks is forgotten, other keys are left alone', () => {
  const to = fakeStore({ 'mml:code:5': 'newer', 'mml:paint:block/dirt': JSON.stringify(painting()), 'mml:name': 'Old', 'other:key': 'x', 'mml:paint-last': 'block/dirt' });
  const read = readBackup(backupText({ code: { 1: 'a' } }), RULES);
  assert.equal(applyBackup(to, read.backup), true);
  assert.equal(to.get('mml:code:5'), null);
  assert.equal(to.get('mml:paint:block/dirt'), null);
  assert.equal(to.get('mml:name'), null, 'no name in the backup: greeting without a name');
  assert.equal(to.get('mml:code:1'), 'a');
  assert.equal(to.get('other:key'), 'x');
});

test('a write that fails part-way puts the old work back', () => {
  const before = { 'mml:code:2': 'old two', 'mml:done:3': '1', 'mml:name': 'Alex' };
  const to = fakeStore(before, { failOn: (k) => k === 'mml:code:4' });
  const read = readBackup(backupText({ code: { 1: 'one', 4: 'four' }, done: [1] }), RULES);
  assert.equal(applyBackup(to, read.backup), false);
  assert.deepEqual(work(to), before);
  assert.equal(to.get('mml:loaded'), null);
});

test('one very long lesson still makes a backup that loads', () => {
  const from = fakeStore({ 'mml:code:2': 'b'.repeat(70000) });
  const made = makeBackup(from, RULES);
  assert.equal(made.ok, true);
  const read = readBackup(made.text, RULES);
  assert.equal(read.ok, true);
  const to = fakeStore();
  applyBackup(to, read.backup);
  assert.equal(to.get('mml:code:2').length, 70000);
});

test('too much code: no backup is made, and the longest lesson is named', () => {
  const from = fakeStore({ 'mml:code:1': 'a'.repeat(200000), 'mml:code:3': 'c'.repeat(900000) });
  assert.deepEqual(makeBackup(from, RULES), { ok: false, reason: 'too-big', lesson: 3 });
});

test('blocked storage with an empty backup still reports that nothing loaded', () => {
  const to = fakeStore({}, { failOn: () => true });
  const read = readBackup(backupText({}), RULES);
  assert.equal(read.ok, true);
  assert.equal(applyBackup(to, read.backup), false);
});

test('the "loaded" mark failing puts the old work back', () => {
  const before = { 'mml:code:2': 'old two' };
  const to = fakeStore(before, { failOn: (k) => k === 'mml:loaded' });
  const read = readBackup(backupText({ code: { 1: 'one' } }), RULES);
  assert.equal(applyBackup(to, read.backup), false);
  assert.deepEqual(work(to), before);
});

test('blocked storage: nothing loads and nothing is lost', () => {
  const to = fakeStore({}, { failOn: () => true });
  const read = readBackup(backupText({ code: { 1: 'one' } }), RULES);
  assert.equal(applyBackup(to, read.backup), false);
});

test('the file name holds the computer\'s own date', () => {
  assert.equal(backupFileName(new Date(2026, 0, 5, 23, 59)), 'mod-lessons-backup-2026-01-05.json');
});

const refused = {
  'over 1,000,000 characters': () => backupText({ code: { 1: 'a'.repeat(1000001) } }),
  'not JSON (a photo)': () => '\x89PNG\r\n\x1a\n....',
  'some other JSON': () => JSON.stringify({ hello: 'world' }),
  'a JSON array': () => '[]',
  'another version': () => backupText({ v: 3 }),
  'lesson 99': () => backupText({ code: { 99: 'x' } }),
  'lesson "01"': () => backupText({ code: { '01': 'x' } }),
  '__proto__ as a lesson': () => '{"kind":"mod-lessons-backup","v":2,"code":{"__proto__":"x"},"done":[],"paintings":{}}',
  'code that is not text': () => backupText({ code: { 1: 42 } }),
  'code not an object': () => backupText({ code: ['a'] }),
  'one bad done mark': () => backupText({ done: [1, 'x'] }),
  'done mark for lesson 99': () => backupText({ done: [99] }),
  'done not a list': () => backupText({ done: '1' }),
  'unknown texture': () => backupText({ paintings: { 'item/../../evil': painting() } }),
  'painting of 255 cells': () => backupText({ paintings: { 'item/diamond': painting().slice(1) } }),
  'painting with a bad colour': () => backupText({ paintings: { 'item/diamond': painting().map((c, i) => (i === 0 ? 'red' : c)) } }),
  'painting all see-through': () => backupText({ paintings: { 'item/diamond': new Array(256).fill(null) } }),
  'empty name': () => backupText({ name: '' }),
  'blank name': () => backupText({ name: '   ' }),
  'name of 41 characters': () => backupText({ name: 'a'.repeat(41) }),
  'name that is not text': () => backupText({ name: 7 }),
  'not text at all': () => null,
};
for (const [name, make] of Object.entries(refused)) {
  test('refused: ' + name, () => {
    const read = readBackup(make(), RULES);
    assert.equal(read.ok, false);
  });
}

// work-backup: "Backups made before the renumbering load into the right lessons".
test('new backups are version 2', () => {
  assert.equal(JSON.parse(makeBackup(fakeStore({ 'mml:code:2': 'x' }), RULES).text).v, 2);
});

test('an old backup loads lessons 2-7 into 5-10', () => {
  const old = JSON.stringify({ kind: 'mod-lessons-backup', v: 1, code: { 1: 'hi', 2: '// recipe' }, done: [2], paintings: {} });
  const read = readBackup(old, RULES);
  assert.equal(read.ok, true);
  const to = fakeStore({ 'mml:code:2': 'command' });
  applyBackup(to, read.backup);
  assert.deepEqual(work(to), { 'mml:code:1': 'hi', 'mml:code:5': '// recipe', 'mml:done:5': '1' });
});

test('an old backup naming lesson 8 is refused', () => {
  assert.equal(readBackup(JSON.stringify({ kind: 'mod-lessons-backup', v: 1, code: { 8: 'x' }, done: [], paintings: {} }), RULES).ok, false);
  assert.equal(readBackup(JSON.stringify({ kind: 'mod-lessons-backup', v: 1, code: {}, done: [8], paintings: {} }), RULES).ok, false);
});

test('a name with spaces at its ends is kept trimmed; 40 characters is allowed', () => {
  const read = readBackup(backupText({ name: '  ' + 'b'.repeat(40) + ' ' }), RULES);
  assert.equal(read.ok, true);
  assert.equal(read.backup.name, 'b'.repeat(40));
});

test('HTML in code and name is kept as the same text', () => {
  const evil = '<img src=x onerror=alert(1)>';
  const read = readBackup(backupText({ code: { 2: evil }, name: evil }), RULES);
  const to = fakeStore();
  applyBackup(to, read.backup);
  assert.equal(to.get('mml:code:2'), evil);
  assert.equal(to.get('mml:name'), evil);
});
