// lessons: "Saved work follows its lesson"; work-backup: "Housekeeping doesn't ask the browser".
// The move of saved work from the old lesson numbers (2-7) to the new ones (5-10).
import test from 'node:test';
import assert from 'node:assert/strict';
import { moveSavedWork, oldToNew } from '../site/js/numbering.js';

// raw: storage without the persist question. failOn: a key that refuses to be written.
function rawStore(entries = {}, { failOn = null } = {}) {
  const m = new Map(Object.entries(entries));
  return {
    map: m,
    get: (k) => (m.has(k) ? m.get(k) : null),
    set(k, v) { if (failOn && failOn(k)) return false; m.set(k, String(v)); return true; },
    remove: (k) => { m.delete(k); },
  };
}
const obj = (s) => Object.fromEntries(s.map);

test('old lesson numbers map to new ones', () => {
  assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 0].map(oldToNew), [1, 5, 6, 7, 8, 9, 10, null, null]);
});

test('old work moves to the new numbers, once, and the marker is set', () => {
  const s = rawStore({ 'mml:code:1': 'hello', 'mml:code:2': 'recipe', 'mml:code:7': 'repaint', 'mml:done:3': '1', 'mml:name': 'Alex', 'mml:paint:item/diamond': '[]' });
  assert.equal(moveSavedWork(s), 'moved');
  assert.deepEqual(obj(s), { 'mml:code:1': 'hello', 'mml:code:5': 'recipe', 'mml:code:10': 'repaint', 'mml:done:6': '1', 'mml:name': 'Alex', 'mml:paint:item/diamond': '[]', 'mml:numbering': '2' });
  s.set('mml:code:2', 'my command');
  assert.equal(moveSavedWork(s), 'done');
  assert.equal(s.get('mml:code:2'), 'my command', 'a second run moves nothing');
});

test('a new browser has nothing to move and just gets the marker', () => {
  const s = rawStore();
  assert.equal(moveSavedWork(s), 'done');
  assert.deepEqual(obj(s), { 'mml:numbering': '2' });
});

test('a move cut short is finished from its record', () => {
  const record = JSON.stringify({ 'mml:code:2': 'recipe', 'mml:done:4': '1' });
  // Cut short after rewriting part of it: the recipe already copied, the old key not yet removed.
  const s = rawStore({ 'mml:numbering-move': record, 'mml:code:5': 'recipe', 'mml:code:2': 'recipe', 'mml:done:4': '1' });
  assert.equal(moveSavedWork(s), 'moved');
  assert.deepEqual(obj(s), { 'mml:code:5': 'recipe', 'mml:done:7': '1', 'mml:numbering': '2' });
});

test('a record that cannot be written changes nothing', () => {
  const before = { 'mml:code:2': 'recipe' };
  const s = rawStore(before, { failOn: (k) => k === 'mml:numbering-move' });
  assert.equal(moveSavedWork(s), 'failed');
  assert.deepEqual(obj(s), before);
});

test('a move that cannot finish keeps its record, so nothing is lost', () => {
  const s = rawStore({ 'mml:code:2': 'recipe', 'mml:code:3': 'item' }, { failOn: (k) => k === 'mml:code:6' });
  assert.equal(moveSavedWork(s), 'failed');
  assert.ok(s.get('mml:numbering-move'), 'the record is kept');
  assert.equal(s.get('mml:numbering'), null);
  assert.deepEqual(JSON.parse(s.get('mml:numbering-move')), { 'mml:code:2': 'recipe', 'mml:code:3': 'item' });
});
