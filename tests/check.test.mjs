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
