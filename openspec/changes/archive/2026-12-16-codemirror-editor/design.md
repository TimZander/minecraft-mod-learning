# Design: The code box on CodeMirror 5, with matching and rainbow brackets

## Context

Today the code box (`site/js/editor.js`) is a `<textarea>` with see-through text over a `<pre>`
coloured by the hand-written `tokenize()` (ADR 0006). `app.js` uses it through
`createEditor(parent, { value, label, onChange })`, which returns `value` (get and set) and
`setErrorLine(n)`. The syntax check and Rhino warnings (`site/js/check.js`) use `tokenize()`.
The owner chose CodeMirror 5 (ADR 0026); CodeMirror 6 and Monaco need a bundler, which the site
doesn't have (ADR 0003).

## Goals / Non-Goals

**Goals:** a code box on CodeMirror 5 with the same outward behaviour as today, plus matching
brackets and quote marks, the no-partner mark and rainbow brackets.

**Non-Goals:** auto-closing brackets; CodeMirror on the review page; CodeMirror's own
`matchbrackets` addon (its pairing doesn't follow the syntax check).

## Decisions

- **CodeMirror 5.65.21, copied in.** From the npm package (integrity
  `sha512-6teYk0bA…E40mQ==`): `lib/codemirror.js`, `lib/codemirror.css`,
  `mode/javascript/javascript.js` and `LICENSE` (MIT), unchanged, in `site/vendor/codemirror/`,
  with a `README.md` naming the version and where they came from. Lesson pages load them as
  classic scripts before `app.js`, which reads `window.CodeMirror`. Other pages don't load them.
- **Same `createEditor` API.** `editor.js` makes a CodeMirror instance with `mode: 'javascript'`,
  `lineNumbers: true`, `indentUnit: 2`, `tabSize: 2`, `indentWithTabs: false`,
  `viewportMargin: Infinity` (the box grows with its code, as today) and `screenReaderLabel`
  for the label. `value` maps to `getValue`/`setValue` and `onChange` to the `change` event;
  `setErrorLine(n)` puts the class `error-line` on line n's wrapper, after clearing it from every
  line, each time it is called, because `setValue` and edits move or drop line classes
  (conformance review R1). Code is only
  ever text in CodeMirror, so shared code still can't become HTML.
- **Tab and Escape.** `extraKeys`: Tab inserts two spaces. A Tab right after Escape, and
  Shift-Tab, are marked `codemirrorIgnore` in the `keydown` event, so the browser moves the focus
  (`CodeMirror.Pass` would only hand them to CodeMirror's next keymap). CodeMirror's other
  default keys stay (undo, redo, select all), except Ctrl-D and Cmd-D, which delete a whole
  line and are mapped to nothing (conformance review S1).
- **Typing keeps his layout** (its own requirement). `smartIndent: false`, so Enter copies the
  previous line's indent and nothing guesses more; `electricChars: false`, so typing `}` never
  moves his code; multiple cursors are off (`configureMouse` returns `addNew: false`).
- **If CodeMirror is missing.** `createEditor` checks `window.CodeMirror`; without it, it uses
  today's editor, kept as `site/js/editor-plain.js` (colours from `tokenize()`, line numbers,
  Tab and Escape), with the same API, so Download, Send to game and Share still work. `app.js`
  never reads `CodeMirror` itself.
- **Colours.** `style.css` sets the box's default text to the old light ink and gives every
  class CodeMirror's JavaScript mode uses a colour readable on the dark background: `keyword`
  and `atom` the old keyword colour; `string` and `string-2` the string colour; `number`;
  `comment`; and `def`, `variable`, `variable-2`, `variable-3`, `property`, `operator`,
  `meta`, `qualifier` and `builtin` the plain ink or a light tint of it. The default theme's
  dark colours never show.
- **Pairing, in `check.js`.** `pairBrackets(code)` returns every bracket in code with its
  partner (or none) and its depth, the way the syntax check reads them (spec review round 2,
  A1). Only when the code doesn't compile (the check's own first test) does it ask the check's
  bracket pass (`findShapeProblem`, changed to name the token it blames) which bracket it
  blames; if it blames a bracket (not an open string or comment), that one bracket is set
  aside with no partner. Every other bracket pairs with a plain stack in order; a closer that
  doesn't fit the top of the stack, or an opener left at the end, has no partner. So valid but
  untidy code always pairs fully, and in `( ] )` the `]` is set aside and `(` pairs with `)`.
  Backtick strings count as strings, so their backticks are quote marks. Brackets are "in code"
  as `tokenize()` sees it: it knows no regular expressions and reads a whole backtick string,
  `${…}` included, as one string, so a bracket inside `/\(/` is counted and one inside `${…}`
  isn't. Lessons use neither. `matchAt(code, cursor)` uses it: the
  character before the cursor if it is a bracket or a quote mark (a string token's first
  character, or its last when the token isn't `open`), else the one after; a quote mark's
  partner is the other end of its string token. Both are pure and tested in Node.
- **Cost.** `pairBrackets` runs right after each change, and its result is kept with the code
  it was made for; cursor moves only look it up, and the marks and rainbow are redrawn with the
  new result before the next cursor move. It is one pass over the tokens plus, only when the
  code doesn't compile, one compile and one bracket pass. With `viewportMargin: Infinity`
  CodeMirror draws every line, as today's editor repaints every line on each key, so a very
  long script (code has no length limit; backups allow up to 1,000,000 characters) is no slower
  to type into than today.
- **Marks are CodeMirror text marks.** After every change, the editor clears its rainbow marks
  and marks each paired bracket with `cm-rb-<depth mod 4>`. On `cursorActivity` and `focus` it
  replaces the cursor marks with `pair`/`nopair` from `matchAt`, and clears them on `blur` and
  while something is selected. `pair` is a light box; `nopair` an orange (`#ffa94d`, about 8:1
  on `#1f2430`) box with a wavy underline, so neither depends on colour alone.
- **Tests reach the code through CodeMirror.** The bench reads and sets the code with the
  instance on `.CodeMirror` (`getValue`/`setValue`), types with the keyboard after clicking
  into the box, and finds colours by CodeMirror's classes.

## Risks / Trade-offs

- [CodeMirror 5 only gets fixes now] → It is stable and has no network or build needs; the
  copy is pinned and only changes on purpose.
- [About 450 KB more for each lesson page] → Loaded once and cached; the pages are small
  otherwise.
- [CodeMirror's colouring and our tokenizer disagree on odd code] → Colours come from
  CodeMirror; the syntax check, pairing and marks come from our tokenizer, as the message does.

## Open Questions

None. The owner answered on 2026-12-16 (ADR 0026): CodeMirror 5; the no-partner mark shows in
orange also right after typing; rainbow brackets yes.
