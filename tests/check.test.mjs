// script-editor: "Code is coloured as it is typed", "Syntax mistakes are shown before download",
// "Code KubeJS can't run is flagged".
import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenize } from '../site/js/highlight.js';
import { checkSyntax, rhinoWarnings } from '../site/js/check.js';

const kinds = (code) => tokenize(code).filter((t) => t.type !== 'space').map((t) => [t.type, t.text]);

test('tokenizer colours keywords, numbers, comments and strings differently from names', () => {
  assert.deepEqual(kinds('let count = 5 // how many'), [
    ['keyword', 'let'], ['name', 'count'], ['punct', '='], ['number', '5'], ['comment', '// how many'],
  ]);
  assert.deepEqual(kinds("say('hi') /* note */ \"two\""), [
    ['name', 'say'], ['punct', '('], ['string', "'hi'"], ['punct', ')'], ['comment', '/* note */'], ['string', '"two"'],
  ]);
});

test('tokens put back together are the original text, so nothing is lost or added', () => {
  const code = "PlayerEvents.loggedIn(event => {\n  // hi <b>\n  event.player.tell('Hello & <i>')\n})\n`x`";
  assert.equal(tokenize(code).map((t) => t.text).join(''), code);
});

test('an unclosed string still ends at the line end', () => {
  const toks = tokenize("let a = 'oops\nlet b = 2");
  assert.deepEqual(toks.find((t) => t.type === 'string'), { type: 'string', text: "'oops", line: 1, open: true });
  assert.ok(toks.some((t) => t.type === 'keyword' && t.line === 2));
});

test('valid code looks ready', () => {
  assert.deepEqual(checkSyntax("ServerEvents.recipes(event => {\n  event.shaped('a', ['b'], { c: 'd' })\n})\n"), { ok: true });
});

test('a missing closing bracket names the line of the bracket that is never closed', () => {
  const r = checkSyntax("PlayerEvents.loggedIn(event => {\n  event.player.tell('Hi')\n  if (true) {\n    let x = 1\n})\n");
  assert.equal(r.ok, false);
  assert.equal(r.line, 3);
  assert.match(r.message, /line 3/);
  assert.match(r.message, /never closed/);
});

test('a wrong closing bracket is reported on its own line', () => {
  const r = checkSyntax("let a = [1, 2)\n");
  assert.equal(r.ok, false);
  assert.equal(r.line, 1);
});

test('an unfinished string names its line', () => {
  const r = checkSyntax("let a = 1\nlet b = 2\nlet c = 3\nlet d = 4\nlet e = 'hello\n");
  assert.equal(r.ok, false);
  assert.equal(r.line, 5);
  assert.match(r.message, /closing quote/);
});

test('other mistakes are found by line when possible', () => {
  const r = checkSyntax("let a = 1\nlet b = = 2\nlet c = 3\n");
  assert.equal(r.ok, false);
  assert.equal(r.line, 2);
});

test('the syntax check never runs the code', () => {
  globalThis.__ran = false;
  assert.deepEqual(checkSyntax('globalThis.__ran = true'), { ok: true });
  assert.equal(globalThis.__ran, false);
  // Code that tries to close the wrapper function and run is a syntax error, not a run.
  const r = checkSyntax('}); globalThis.__ran = true; (function(){');
  assert.equal(r.ok, false);
  assert.equal(globalThis.__ran, false);
});

test('modern JavaScript KubeJS may not run is flagged with its line', () => {
  const w = rhinoWarnings("let a = 1\nlet b = `hi ${a}`\nclass X {}\nasync function f() { await g() }\nlet c = a?.b\n");
  assert.deepEqual(w.map((x) => x.line), [2, 3, 4, 4, 5]);
  assert.match(w[0].what, /backtick/);
});

test('the same words inside strings and comments are not flagged', () => {
  assert.deepEqual(rhinoWarnings("// class async await ?. `\nlet s = 'class ` ?.'\n"), []);
});

// script-editor: "Matching brackets and quote marks are shown", "Brackets pair up the way the
// syntax check reads them", "A bracket or quote mark with no partner is shown as a mistake",
// "Brackets are coloured by how deeply they are nested".
import { pairBrackets, matchAt } from '../site/js/check.js';

// The offset just after (or before) the n-th occurrence of `s` in `code`.
const after = (code, s, n = 1) => { let i = -1; for (let k = 0; k < n; k++) i = code.indexOf(s, i + 1); return i + s.length; };
const before = (code, s, n = 1) => after(code, s, n) - s.length;
const at = (code, s, n = 1) => before(code, s, n);
const pair = (a, b) => [{ at: a, kind: 'pair' }, { at: b, kind: 'pair' }].sort((x, y) => x.at - y.at);
const sorted = (m) => m.slice().sort((x, y) => x.at - y.at);

const BLOCK = 'run(() => {\ngo()\n})';
test('a block: the { and its } are marked, nothing else', () => {
  assert.deepEqual(sorted(matchAt(BLOCK, after(BLOCK, '{'))), pair(at(BLOCK, '{'), at(BLOCK, '}')));
});

test('nested brackets: the inner pair, not the outer', () => {
  const c = "event.player.tell('Hi')";
  assert.deepEqual(sorted(matchAt(c, after(c, 'tell('))), pair(at(c, '('), at(c, ')')));
});

test("a message: both quote marks", () => {
  const c = "tell('Hello!')";
  assert.deepEqual(sorted(matchAt(c, after(c, "('"))), pair(at(c, "'"), at(c, "'", 2)));
});

test('before wins: between the closing quote and the bracket, the quotes', () => {
  const c = "tell('Hi')";
  assert.deepEqual(sorted(matchAt(c, before(c, ')'))), pair(at(c, "'"), at(c, "'", 2)));
});

test('nothing in a word, in a string or in a comment', () => {
  assert.deepEqual(matchAt('player', 3), []);
  const s = "'Hi :('";
  assert.deepEqual(matchAt(s, before(s, '(')), []);
  const c = '// { here';
  assert.deepEqual(matchAt(c, before(c, '{')), []);
});

test('a missing inner } : the outer { pairs with the last }', () => {
  const c = 'run(() => {\n  if (ok) {\n  go()\n})';
  assert.deepEqual(sorted(matchAt(c, after(c, '{'))), pair(at(c, '{'), at(c, '}')));
  assert.deepEqual(matchAt(c, after(c, '{', 2)), [{ at: at(c, '{', 2), kind: 'nopair' }]);
});

test('( ] ): the ( pairs with ), the ] has no partner', () => {
  const c = '( ] )';
  assert.deepEqual(sorted(matchAt(c, 1)), pair(0, 4));
  assert.deepEqual(matchAt(c, 3), [{ at: 2, kind: 'nopair' }]);
});

test('untidy but correct code pairs fully', () => {
  const c = 'a(function() {\n  b({\n})\n  })';
  assert.equal(pairBrackets(c).filter((b) => b.partner === null).length, 0);
  assert.deepEqual(sorted(matchAt(c, after(c, '{', 2))), pair(at(c, '{', 2), at(c, '}')));
});

test('no partner: a missing }, an extra }, go( just typed, an open string', () => {
  const m = 'run(() => {\ngo()';
  assert.deepEqual(matchAt(m, after(m, '{')), [{ at: at(m, '{'), kind: 'nopair' }]);
  const e = 'go() }';
  assert.deepEqual(matchAt(e, e.length), [{ at: 5, kind: 'nopair' }]);
  assert.deepEqual(matchAt('go(', 3), [{ at: 2, kind: 'nopair' }]);
  assert.deepEqual(sorted(matchAt('go()', 4)), pair(2, 3));
  const o = "tell('Hello)";
  assert.deepEqual(matchAt(o, after(o, "'")), [{ at: at(o, "'"), kind: 'nopair' }]);
});

test('backticks are quote marks', () => {
  const c = 'x = `hi`';
  assert.deepEqual(sorted(matchAt(c, after(c, '`'))), pair(at(c, '`'), at(c, '`', 2)));
});

test('depths: each pair has one depth, one more than the pair around it', () => {
  const c = 'run(() => { go([1]) })';
  const b = pairBrackets(c);
  const depthAt = (i) => b.find((x) => x.at === i).depth;
  const idx = (s, n) => at(c, s, n);
  assert.equal(depthAt(idx('(', 1)), 0);
  assert.equal(depthAt(idx('(', 2)), 1);
  assert.equal(depthAt(idx('{', 1)), 1);
  assert.equal(depthAt(idx('(', 3)), 2);
  assert.equal(depthAt(idx('[', 1)), 3);
  for (const x of b) if (x.partner !== null) assert.equal(depthAt(x.partner), x.depth);
  const e = pairBrackets('go() }');
  assert.equal(e.find((x) => x.ch === '}').partner, null);
});

test('the syntax check says the same things as before', () => {
  assert.deepEqual(checkSyntax('run(() => {\n  if (ok) {\n  go()\n})').line, 2);
  assert.equal(checkSyntax('go() }').ok, false);
});
