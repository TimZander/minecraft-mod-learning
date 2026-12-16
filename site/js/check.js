// Checks the learner's code without running it.
//
// `new Function(code)` compiles the text into a function that is never called, so nothing in
// it runs. The Function constructor parses the body on its own, so code like `}); run();` can't
// close the wrapper and escape: it is just a syntax error. Browsers don't give a reliable line
// for these errors (V8 gives none), so the line comes from this file's own checks.
import { tokenize } from './highlight.js';

const OPEN = { '(': ')', '[': ']', '{': '}' };
const CLOSE = { ')': '(', ']': '[', '}': '{' };

const withOffsets = (tokens) => {
  let at = 0;
  for (const t of tokens) {
    t.at = at;
    at += t.text.length;
  }
  return tokens;
};

function compiles(code) {
  try {
    // Compiles only. The returned function is thrown away, never called.
    new Function(code); // eslint-disable-line no-new-func
    return null;
  } catch (e) {
    return e;
  }
}

const indentOf = (lines, n) => {
  const m = /^[ \t]*/.exec(lines[n - 1] || '');
  return m[0].replace(/\t/g, '  ').length;
};

// Looks for an unfinished string or comment, or brackets that don't pair up.
// The problem names the token it blames as `token` (with `at`, its offset), so bracket pairing
// can agree with the message (script-editor, "Brackets pair up the way the syntax check reads
// them").
function findShapeProblem(code) {
  const tokens = withOffsets(tokenize(code));
  const lines = code.split('\n');
  for (const t of tokens) {
    if (t.open && t.type === 'string') {
      const q = t.text[0];
      return { line: t.line, token: t, message: 'On line ' + t.line + ', the text is missing its closing quote ' + q + '.' };
    }
    if (t.open && t.type === 'comment') {
      return { line: t.line, token: t, message: 'On line ' + t.line + ', a comment starting /* is never closed with */.' };
    }
  }
  const stack = [];
  const neverClosed = (o) => ({
    line: o.line,
    token: o.tok,
    message: 'On line ' + o.line + ', a ' + o.ch + ' is never closed. Add a ' + OPEN[o.ch] + ' where that part ends.',
  });
  for (const t of tokens) {
    if (t.type !== 'punct') continue;
    if (OPEN[t.text]) {
      stack.push({ ch: t.text, line: t.line, tok: t });
    } else if (CLOSE[t.text]) {
      const want = CLOSE[t.text];
      const top = stack[stack.length - 1];
      // A closer at the start of a line usually belongs to the opener whose line has the same
      // indent. If a deeper opener fits better, the one on top is the one never closed.
      const lineText = lines[t.line - 1] || '';
      const startsLine = lineText.trim().startsWith(t.text);
      const ind = indentOf(lines, t.line);
      const deeperMatch = (pred) => {
        for (let k = stack.length - 2; k >= 0; k--) if (pred(stack[k])) return stack[k];
        return null;
      };
      if (top && top.ch === want) {
        if (startsLine && indentOf(lines, top.line) > ind &&
          deeperMatch((o) => o.ch === want && indentOf(lines, o.line) === ind)) {
          return neverClosed(top);
        }
        stack.pop();
      } else if (top && deeperMatch((o) => o.ch === want)) {
        return neverClosed(top);
      } else if (top) {
        return {
          line: t.line,
          token: t,
          message: 'On line ' + t.line + ', this ' + t.text + " doesn't match the " + top.ch + ' opened on line ' + top.line + '.',
        };
      } else {
        return { line: t.line, token: t, message: 'On line ' + t.line + ', this ' + t.text + ' has nothing to close.' };
      }
    }
  }
  if (stack.length) return neverClosed(stack[stack.length - 1]);
  return null;
}

// "The code just ended too soon" errors, which mean the problem is further down.
const ENDED_EARLY = /end of (input|script)|unexpected eof|missing \} |expected expression, got end|unterminated/i;

// Compiles growing prefixes of the code; the first line where the error isn't "ended too
// soon" is where the mistake is.
function findByPrefix(code) {
  const lines = code.split('\n');
  for (let k = 1; k <= lines.length; k++) {
    const err = compiles(lines.slice(0, k).join('\n'));
    if (err && !ENDED_EARLY.test(String(err.message))) return k;
  }
  return null;
}

// Returns { ok: true } or { ok: false, line (or null), message }.
export function checkSyntax(code) {
  const err = compiles(code);
  if (!err) return { ok: true };
  const shape = findShapeProblem(code);
  if (shape) return { ok: false, line: shape.line, message: shape.message };
  const line = findByPrefix(code);
  if (line) {
    return { ok: false, line, message: "On line " + line + ", something doesn't make sense to JavaScript. Look for a typo or a missing comma." };
  }
  return { ok: false, line: null, message: "There's a mistake somewhere in the code. Look for a typo or a missing bracket." };
}

// JavaScript a browser accepts but the lessons avoid, because KubeJS (Rhino) may not run it.
// Only real code is checked: the tokenizer has already set strings and comments aside.
export function rhinoWarnings(code) {
  const out = [];
  for (const t of tokenize(code)) {
    if (t.type === 'string' && t.backtick) {
      out.push({ line: t.line, what: "a backtick string (`...`). Use 'quotes' and + instead." });
    } else if (t.type === 'keyword' && (t.text === 'class' || t.text === 'async' || t.text === 'await')) {
      out.push({ line: t.line, what: "the word '" + t.text + "', which KubeJS may not run." });
    } else if (t.type === 'punct' && t.text === '?.') {
      out.push({ line: t.line, what: "'?.', which KubeJS may not run. Use an if instead." });
    }
  }
  return out;
}

// ---------- Bracket pairing (script-editor) ----------

let cache = { code: null };

// Every bracket in code (not in a string or comment, as tokenize() sees it), in order:
// { at, ch, partner (the other bracket's offset, or null), depth }. Brackets pair up in order;
// a closer that doesn't fit the open bracket before it, or an opener never closed, has no
// partner. When the code doesn't compile and the syntax check blames a bracket, that one is set
// aside first, so the marks and the message agree.
export function pairBrackets(code) {
  if (cache.code === code) return cache.brackets;
  const tokens = withOffsets(tokenize(code));
  let blamed = null;
  // compiles() returns the error, or null when the code compiles.
  if (compiles(code)) {
    const problem = findShapeProblem(code);
    if (problem && problem.token && problem.token.type === 'punct') blamed = problem.token.at;
  }
  const brackets = [];
  const stack = [];
  for (const t of tokens) {
    if (t.type !== 'punct' || !(OPEN[t.text] || CLOSE[t.text])) continue;
    const b = { at: t.at, ch: t.text, partner: null, depth: stack.length };
    brackets.push(b);
    if (t.at === blamed) continue;
    if (OPEN[t.text]) {
      stack.push(b);
    } else {
      const top = stack[stack.length - 1];
      if (top && OPEN[top.ch] === t.text) {
        stack.pop();
        top.partner = b.at;
        b.partner = top.at;
        b.depth = top.depth;
      }
    }
  }
  cache = { code, tokens, brackets };
  return brackets;
}

// What to mark for a cursor at `cursor` (an offset): [] , two { at, kind: 'pair' }, or one
// { at, kind: 'nopair' }. The character just before the cursor counts if it is a bracket or a
// quote mark, else the one just after.
export function matchAt(code, cursor) {
  const brackets = pairBrackets(code);
  const tokens = cache.tokens;
  const look = (i) => {
    if (i < 0 || i >= code.length) return null;
    const b = brackets.find((x) => x.at === i);
    if (b) return b.partner === null ? [{ at: i, kind: 'nopair' }] : [{ at: i, kind: 'pair' }, { at: b.partner, kind: 'pair' }];
    const s = tokens.find((t) => t.type === 'string' && i >= t.at && i < t.at + t.text.length);
    if (!s) return null;
    const last = s.at + s.text.length - 1;
    const closed = !s.open && s.text.length > 1;
    if (i === s.at) return closed ? [{ at: s.at, kind: 'pair' }, { at: last, kind: 'pair' }] : [{ at: s.at, kind: 'nopair' }];
    if (closed && i === last) return [{ at: s.at, kind: 'pair' }, { at: last, kind: 'pair' }];
    return null;
  };
  return look(cursor - 1) || look(cursor) || [];
}
