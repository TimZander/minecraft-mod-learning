// A small JavaScript tokenizer for colouring code (ADR 0006) and for the syntax check.
// It never builds HTML: the editor puts each token's text into a <span> with textContent.
// Every character of the input ends up in exactly one token, in order.

const KEYWORDS = new Set([
  'let', 'const', 'var', 'if', 'else', 'for', 'while', 'do', 'return', 'function', 'new',
  'true', 'false', 'null', 'undefined', 'break', 'continue', 'switch', 'case', 'default',
  'typeof', 'instanceof', 'in', 'of', 'this', 'class', 'async', 'await', 'try', 'catch',
  'finally', 'throw', 'delete', 'void', 'yield', 'import', 'export',
]);

const isIdStart = (c) => /[A-Za-z_$]/.test(c);
const isId = (c) => /[A-Za-z0-9_$]/.test(c);
const isDigit = (c) => c >= '0' && c <= '9';

// Returns [{ type, text, line, open? , backtick? }]. type is one of:
// space, comment, string, number, keyword, name, punct. `open` marks a string or comment that
// never ends; `line` is the 1-based line the token starts on.
export function tokenize(code) {
  const out = [];
  let i = 0;
  let line = 1;
  const push = (type, start, extra) => {
    const text = code.slice(start, i);
    const tok = { type, text, line };
    if (extra) Object.assign(tok, extra);
    out.push(tok);
    for (let k = 0; k < text.length; k++) if (text[k] === '\n') line++;
  };
  while (i < code.length) {
    const start = i;
    const c = code[i];
    const next = code[i + 1];
    if (/\s/.test(c)) {
      while (i < code.length && /\s/.test(code[i])) i++;
      push('space', start);
    } else if (c === '/' && next === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      push('comment', start);
    } else if (c === '/' && next === '*') {
      const end = code.indexOf('*/', i + 2);
      i = end === -1 ? code.length : end + 2;
      push('comment', start, end === -1 ? { open: true } : null);
    } else if (c === "'" || c === '"') {
      i++;
      let closed = false;
      while (i < code.length && code[i] !== '\n') {
        if (code[i] === '\\') { i += 2; continue; }
        if (code[i] === c) { i++; closed = true; break; }
        i++;
      }
      if (i > code.length) i = code.length;
      push('string', start, closed ? null : { open: true });
    } else if (c === '`') {
      i++;
      let closed = false;
      while (i < code.length) {
        if (code[i] === '\\') { i += 2; continue; }
        if (code[i] === '`') { i++; closed = true; break; }
        i++;
      }
      if (i > code.length) i = code.length;
      push('string', start, closed ? { backtick: true } : { backtick: true, open: true });
    } else if (isDigit(c) || (c === '.' && isDigit(next || ''))) {
      if (c === '0' && (next === 'x' || next === 'X')) {
        i += 2;
        while (i < code.length && /[0-9a-fA-F_]/.test(code[i])) i++;
      } else {
        while (i < code.length && /[0-9_.]/.test(code[i])) i++;
        if (code[i] === 'e' || code[i] === 'E') {
          i++;
          if (code[i] === '+' || code[i] === '-') i++;
          while (i < code.length && isDigit(code[i])) i++;
        }
      }
      push('number', start);
    } else if (isIdStart(c)) {
      while (i < code.length && isId(code[i])) i++;
      push(KEYWORDS.has(code.slice(start, i)) ? 'keyword' : 'name', start);
    } else if (c === '?' && next === '.' && !isDigit(code[i + 2] || '')) {
      i += 2;
      push('punct', start);
    } else if (c === '=' && next === '>') {
      i += 2;
      push('punct', start);
    } else {
      i++;
      push('punct', start);
    }
  }
  return out;
}
