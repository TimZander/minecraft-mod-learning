// lessons: "The first lessons", "Each lesson has the same parts", "Each challenge has one hint",
// "Ideas are tied to Scratch", "Lesson code explains itself", "Lessons come in a fixed order";
// script-editor: "Download gives files in the right folders".
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LESSONS, TEST_MOD } from '../site/lessons/lessons.js';
import { checkSyntax, rhinoWarnings } from '../site/js/check.js';
import { tokenize } from '../site/js/highlight.js';

const TITLES = ['Say hello', 'Your own recipe', 'Make an item', 'Magic wand', 'Item rain', 'Mob drops', 'Repaint Minecraft'];

test('seven lessons, numbered from 1, with these titles in this order', () => {
  assert.deepEqual(LESSONS.map((l) => l.title), TITLES);
  assert.deepEqual(LESSONS.map((l) => l.n), [1, 2, 3, 4, 5, 6, 7]);
});

test('every lesson has every part', () => {
  for (const l of LESSONS) {
    const where = 'lesson ' + l.n;
    assert.ok(l.goal && !/\.\s+\S/.test(l.goal.trim()), where + ': goal is one sentence');
    assert.ok(Array.isArray(l.ideas) && l.ideas.length >= 1 && l.ideas.length <= 2, where + ': one or two ideas');
    for (const idea of l.ideas) {
      assert.ok(idea.name && idea.text, where + ': idea has a name and words');
      assert.ok(idea.scratch && idea.scratch.block && idea.scratch.category, where + ': idea names a Scratch block');
    }
    assert.ok(l.explanation.length >= 1, where + ': explanation');
    assert.ok(l.steps.length >= 2, where + ': numbered steps');
    assert.ok(l.challenge, where + ': challenge');
    assert.equal(typeof l.hint, 'string', where + ': exactly one hint');
    assert.ok(l.hint.length > 0);
  }
});

test("lesson 1's event idea is compared to the green flag hat block", () => {
  const idea = LESSONS[0].ideas.find((i) => /event/i.test(i.name));
  assert.match(idea.scratch.block, /when green flag clicked/);
});

test('each lesson has one editable script, under kubejs/, named for its lesson', () => {
  for (const l of LESSONS) {
    const scripts = l.files.filter((f) => f.editable);
    assert.equal(scripts.length, 1, 'lesson ' + l.n);
    const s = scripts[0];
    assert.match(s.path, /^kubejs\/(server_scripts|startup_scripts)\/lesson\d+_[a-z_]+\.js$/);
    assert.ok(s.path.split('/').pop().startsWith('lesson' + l.n + '_'), s.path);
    for (const f of l.files) assert.ok(f.path.startsWith('kubejs/'), f.path);
  }
  // Recipes and events in server_scripts; registry items in startup_scripts.
  assert.match(LESSONS[2].files.find((f) => f.editable).path, /startup_scripts/);
  for (const n of [1, 2, 4, 5, 6, 7]) assert.match(LESSONS[n - 1].files.find((f) => f.editable).path, /server_scripts/);
});

test("lesson 3's zip has the texture at the path KubeJS reads, the same bytes as the committed PNG", () => {
  const tex = LESSONS[2].files.find((f) => f.base64);
  assert.equal(tex.path, 'kubejs/assets/kubejs/textures/item/ruby.png');
  const committed = fs.readFileSync(new URL('../site/lessons/assets/ruby.png', import.meta.url));
  assert.deepEqual(Buffer.from(tex.base64, 'base64'), committed);
});

test('every starter script compiles and uses nothing KubeJS may not run', () => {
  for (const l of LESSONS) {
    const s = l.files.find((f) => f.editable).starter;
    assert.deepEqual(checkSyntax(s), { ok: true }, 'lesson ' + l.n);
    assert.deepEqual(rhinoWarnings(s), [], 'lesson ' + l.n);
    // Also avoid what the Rhino check can't see: destructuring, spread, for-of.
    const codeOnly = tokenize(s).filter((t) => t.type !== 'comment' && t.type !== 'string').map((t) => t.text).join('');
    assert.doesNotMatch(codeOnly, /\b(const|let|var)\s*[[{]|\.\.\.|\bfor\s*\(\s*(const|let|var)\s+\w+\s+of\b/, 'lesson ' + l.n);
  }
});

test('every starter line explains itself: a comment above it or on it, or only closing brackets', () => {
  for (const l of LESSONS) {
    const lines = l.files.find((f) => f.editable).starter.split('\n');
    lines.forEach((line, i) => {
      const t = line.trim();
      if (t === '' || t.startsWith('//') || /^[)}\]]+[)}\]]*;?$/.test(t)) return;
      const prev = (lines[i - 1] || '').trim();
      assert.ok(prev.startsWith('//') || t.includes('//'), 'lesson ' + l.n + ' line ' + (i + 1) + ': ' + t);
    });
  }
});

test('the home page lists the setup guide first, then every lesson in order', () => {
  const html = fs.readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  const links = [...html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>/g)].map((m) => m[1]).filter((h) => /setup\.html|lessons\/\d\.html/.test(h));
  assert.deepEqual(links, ['setup.html', ...LESSONS.map((l) => 'lessons/' + l.n + '.html')]);
  TITLES.forEach((t) => assert.ok(html.includes(t), t));
});

test('every lesson page exists and names its lesson', () => {
  for (const l of LESSONS) {
    const html = fs.readFileSync(new URL('../site/lessons/' + l.n + '.html', import.meta.url), 'utf8');
    assert.match(html, new RegExp('data-lesson="' + l.n + '"'));
    assert.ok(html.includes(l.title));
  }
});

test("the setup guide's test mod is a hello server script under lesson 1's file name", () => {
  assert.equal(TEST_MOD.path, 'kubejs/server_scripts/lesson1_hello.js');
  assert.match(TEST_MOD.code, /PlayerEvents\.loggedIn\(event => \{/);
  assert.match(TEST_MOD.code, /event\.player\.tell\('Hello! Your mods are working\.'\)/);
});

test('lesson 1 starts from the test mod and asks him to change it, then add his name', () => {
  const l = LESSONS[0];
  const file = l.files.find((f) => f.editable);
  assert.equal(file.path, TEST_MOD.path);
  assert.equal(file.starter, TEST_MOD.code);
  assert.match(l.steps[0], /Change the words between the quote marks/);
  assert.match(l.challenge, /your Minecraft name/);
});
