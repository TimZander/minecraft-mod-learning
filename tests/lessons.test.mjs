// lessons: "The first lessons", "Each lesson has the same parts", "Each challenge has one hint",
// "Ideas are tied to Scratch", "Lesson code explains itself", "Lessons come in a fixed order";
// script-editor: "Download gives files in the right folders"; and from hello-command-lessons:
// "Lesson 2 makes a /hello command", "Lesson 3 says the next message each time", "Lesson 4 picks
// a message at random", "Starter code doesn't answer earlier challenges", "Each idea is taught
// once", "Explore more is extra credit".
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LESSONS, TEST_MOD } from '../site/lessons/lessons.js';
import { checkSyntax, rhinoWarnings } from '../site/js/check.js';
import { tokenize } from '../site/js/highlight.js';

const TITLES = ['Say hello', 'Your own command', 'A list of messages', 'A surprise message', 'Your own recipe', 'Make an item', 'Magic wand', 'Item rain', 'Mob drops', 'Repaint Minecraft'];
const L = (n) => LESSONS[n - 1];
const starter = (n) => L(n).files.find((f) => f.editable).starter;

test('ten lessons, numbered from 1, with these titles in this order', () => {
  assert.deepEqual(LESSONS.map((l) => l.title), TITLES);
  assert.deepEqual(LESSONS.map((l) => l.n), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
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

test('each lesson has one editable script, under kubejs/, named for its lesson; lessons 2-4 share one', () => {
  for (const l of LESSONS) {
    const scripts = l.files.filter((f) => f.editable);
    assert.equal(scripts.length, 1, 'lesson ' + l.n);
    const s = scripts[0];
    assert.match(s.path, /^kubejs\/(server_scripts|startup_scripts)\/lesson\d+_[a-z_]+\.js$/);
    const owner = l.n >= 2 && l.n <= 4 ? 2 : l.n;
    assert.ok(s.path.split('/').pop().startsWith('lesson' + owner + '_'), s.path);
    for (const f of l.files) assert.ok(f.path.startsWith('kubejs/'), f.path);
  }
  for (const n of [3, 4]) assert.equal(L(n).files[0].path, L(2).files[0].path);
  assert.equal(L(2).files[0].path, 'kubejs/server_scripts/lesson2_hello.js');
  // Recipes and events in server_scripts; registry items in startup_scripts.
  assert.match(L(6).files.find((f) => f.editable).path, /startup_scripts/);
  for (const n of [1, 2, 3, 4, 5, 7, 8, 9, 10]) assert.match(L(n).files.find((f) => f.editable).path, /server_scripts/);
});

test("lesson 6's zip has the texture at the path KubeJS reads, the same bytes as the committed PNG", () => {
  const tex = L(6).files.find((f) => f.base64);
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
  const links = [...html.matchAll(/<a[^>]+href="([^"]+)"[^>]*>/g)].map((m) => m[1]).filter((h) => /setup\.html|lessons\/\d+\.html/.test(h));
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

// ---------- hello-command-lessons ----------

// Runs a /hello lesson's starter with stand-ins for KubeJS: ServerEvents.basicPublicCommand
// records its handler; a player's tell records each message.
function runHello(code, random) {
  const handlers = {};
  const ServerEvents = { basicPublicCommand: (name, fn) => { handlers[name] = fn; } };
  const MathStub = Object.create(Math);
  if (random) MathStub.random = random;
  new Function('ServerEvents', 'Math', code)(ServerEvents, MathStub);
  const said = [];
  const player = { tell: (m) => said.push(String(m)), username: 'Alex' };
  return { handlers, said, hello: (input = '') => handlers.hello({ player, input }) };
}

test('lesson 2: one idea, the command; /hello says its message; steps say /reload then /hello, never leave', () => {
  const l = L(2);
  assert.equal(l.ideas.length, 1);
  assert.match(l.ideas[0].name, /command/i);
  const r = runHello(starter(2));
  assert.deepEqual(Object.keys(r.handlers), ['hello']);
  r.hello();
  assert.equal(r.said.length, 1);
  assert.equal(r.said[0], /tell\('([^']*)'\)/.exec(starter(2))[1], 'it says the message in the code');
  const steps = l.steps.join(' ');
  assert.ok(steps.indexOf('/reload') >= 0 && steps.indexOf('/hello') > steps.indexOf('/reload'), steps);
  assert.doesNotMatch(steps, /leave|rejoin|join it again/i);
  assert.match(l.challenge, /second command|another command|\/bye/i);
});

test('lesson 3: three or more messages in order, then the first again; explains .length', () => {
  const r = runHello(starter(3));
  const n = 3;
  for (let i = 0; i < n + 1; i++) r.hello();
  assert.ok(new Set(r.said).size >= 3, r.said.join(' | '));
  assert.equal(r.said[3], r.said[0]);
  assert.notEqual(r.said[1], r.said[0]);
  const runAll = runHello(starter(3));
  for (let i = 0; i < 12; i++) runAll.hello();
  const distinct = [...new Set(runAll.said)];
  assert.ok(distinct.length >= 3);
  for (let i = 0; i < 12; i++) assert.equal(runAll.said[i], distinct[i % distinct.length]);
  assert.match(L(3).explanation.join(' '), /\.length/);
});

test('lesson 4: only messages from its list, at least two different ones in 20 runs', () => {
  const list = runHello(starter(3));
  for (let i = 0; i < 12; i++) list.hello();
  const messages = [...new Set(list.said)];
  const r = runHello(starter(4));
  for (let i = 0; i < 20; i++) r.hello();
  assert.ok(new Set(r.said).size >= 2, r.said.join(' | '));
  for (const m of r.said) assert.ok(messages.includes(m), 'not from the list: ' + m);
  // Every possible pick: Math.random() just under 1 and exactly 0 stay inside the list.
  const lo = runHello(starter(4), () => 0); lo.hello();
  const hi = runHello(starter(4), () => 0.9999999); hi.hello();
  for (const m of [...lo.said, ...hi.said]) assert.ok(messages.includes(m), 'not from the list: ' + m);
});

test('lessons 3 and 4: steps say /reload then /hello, never to leave the world', () => {
  for (const n of [3, 4]) {
    const steps = L(n).steps.join(' ');
    assert.ok(steps.indexOf('/reload') >= 0 && steps.indexOf('/hello') > steps.indexOf('/reload'), 'lesson ' + n);
    assert.doesNotMatch(steps, /leave|rejoin|join it again/i, 'lesson ' + n);
  }
});

test("no lesson's starter matches an earlier lesson's challenge answer", () => {
  for (const l of LESSONS) {
    if (l.n < LESSONS.length) assert.ok(l.answer instanceof RegExp, 'lesson ' + l.n + ' names its answer pattern');
    for (const later of LESSONS.filter((x) => x.n > l.n)) {
      const code = later.files.find((f) => f.editable).starter;
      assert.doesNotMatch(code, l.answer || /(?!)/, 'lesson ' + later.n + ' gives away lesson ' + l.n);
    }
  }
});

test('each idea is taught once; lessons 8, 9 and 10 say where theirs came from', () => {
  const seen = new Map();
  for (const l of LESSONS) {
    for (const idea of l.ideas) {
      const key = idea.name.toLowerCase();
      assert.ok(!seen.has(key), idea.name + ' in lesson ' + l.n + ' and lesson ' + seen.get(key));
      seen.set(key, l.n);
    }
  }
  assert.match(L(8).explanation.join(' '), /lesson 3/);
  assert.match(L(9).explanation.join(' '), /lesson 4/);
  assert.match(L(10).explanation.join(' '), /lesson 3/);
  assert.match(L(4).explanation.join(' '), /variable[^.]*lesson 3|lesson 3[^.]*variable/);
  assert.doesNotMatch(L(9).ideas.map((i) => i.name).join(' '), /random/i);
});

test('lessons 1-4 end with an Explore more part: one thing, something to try, a link', () => {
  for (const n of [1, 2, 3, 4]) {
    const e = L(n).explore;
    assert.ok(e && e.thing && e.text, 'lesson ' + n);
    assert.ok(Array.isArray(e.tries) && e.tries.length >= 1, 'lesson ' + n);
    assert.match(e.link.href, /^https:\/\/kubejs\.com\/?$/);
  }
  assert.match(L(1).explore.tries.join(' '), /health/);
});

// concept-explanations: "Each idea has a Tell me more", "A Concepts page lists every idea".
test('every idea has a longer explanation and a small example, with no challenge answer in them', () => {
  for (const l of LESSONS) {
    for (const idea of l.ideas) {
      const where = 'lesson ' + l.n + ' ' + idea.name;
      assert.ok(Array.isArray(idea.more) && idea.more.length >= 1, where + ': longer explanation');
      for (const p of idea.more) assert.ok(typeof p === 'string' && p.length > 0, where);
      const words = idea.more.join(' ').split(/\s+/).length;
      assert.ok(words <= 120, where + ': ' + words + ' words, keep it short');
      assert.ok(words > idea.text.split(/\s+/).length, where + ': longer than the card');
      assert.ok(typeof idea.example === 'string' && idea.example.trim().length > 0, where + ': example');
      for (const other of LESSONS) {
        if (!other.answer) continue;
        for (const s of [...idea.more, idea.example]) assert.doesNotMatch(s, other.answer, where + ' gives away lesson ' + other.n);
      }
    }
  }
  // Lesson 10's challenge (repaint a second thing) has no pattern; its idea's example only gives
  // items from a list, never a texture. Lesson 1's challenge: the player's name.
  for (const idea of L(10).ideas) assert.doesNotMatch(idea.more.join(' ') + idea.example, /\.png|texture|repaint/i, 'lesson 10 ' + idea.name);
  for (const l of LESSONS) for (const idea of l.ideas) assert.doesNotMatch(idea.more.join(' ') + idea.example, /username/, l.n + ' ' + idea.name);
});

test("lesson 3's Variable explains next = next + 1 step by step", () => {
  const v = L(3).ideas.find((i) => i.name === 'Variable');
  const more = v.more.join(' ');
  assert.match(more, /next = next \+ 1/);
  assert.match(more, /right/i);
  assert.match(more, /left/i);
});

// concept-explanations: "Lesson 3 tries a fixed position".
test('lesson 3: after four hellos, try messages[1], [0], [5], then put messages[next] back; no random', () => {
  const steps = L(3).steps;
  const at = (re) => steps.findIndex((s) => re.test(s));
  const four = at(/four times/);
  const one = at(/messages\[1\]/), zero = at(/messages\[0\]/), five = at(/messages\[5\]/);
  const back = steps.findLastIndex((s) => /messages\[next\]/.test(s));
  assert.ok(four >= 0 && four < one && one < zero && zero < five && five < back, [four, one, zero, five, back].join(','));
  assert.match(steps[one], /second/);
  assert.match(steps[zero], /first/);
  assert.match(steps[five], /null/);
  assert.match(steps[back], /back/i);
  for (const s of [one, zero, five]) assert.match(steps[s], /\/reload[\s\S]*\/hello/, 'step ' + (s + 1));
  const all = JSON.stringify(L(3), (k, v) => (v instanceof RegExp ? String(v) : v));
  assert.doesNotMatch(all, /Math\.random/);
});

// concept-explanations: "Lesson 8 plays with the equation".
test("lesson 8 ends with an Explore more about its equation, one try random, crediting lesson 4", () => {
  const e = L(8).explore;
  assert.ok(e && e.thing && e.text, 'lesson 8 explore');
  assert.match(e.thing, /i - 5/);
  assert.ok(e.tries.length >= 3);
  const random = e.tries.filter((t) => /Math\.random\(\)/.test(t));
  assert.equal(random.length >= 1, true);
  assert.match(random[0], /lesson 4/);
  assert.match(e.tries.join(' '), /i \* 2 - 10/);
  assert.match(e.tries.join(' '), /offset\(i, i, 0\)/);
  for (const t of e.tries) assert.match(t, /\byou see\b|\bland\b/, 'says what he will see: ' + t);
  assert.match(e.link.href, /^https:\/\/kubejs\.com\/?$/);
});
