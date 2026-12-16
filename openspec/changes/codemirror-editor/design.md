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
  `setErrorLine(n)` adds the class `error` to line n's gutter (`addLineClass`). Code is only
  ever text in CodeMirror, so shared code still can't become HTML.
- **Tab and Escape.** `extraKeys`: Tab inserts two spaces, unless Escape was the key before, in
  which case it returns `CodeMirror.Pass` so the browser moves the focus on.
- **Colours.** CodeMirror's JavaScript mode gives `cm-keyword`, `cm-string`, `cm-number`,
  `cm-comment`, `cm-def`/`cm-variable`; `style.css` gives them the colours the old `t-*`
  classes had, on the same dark background.
- **Pairing, in `check.js`.** `pairBrackets(code)` returns every bracket in code with its
  partner (or none) and its depth, the way the syntax check reads them: the check's bracket
  pass (`findShapeProblem`, which uses indentation to tell which bracket is missing) is changed
  to name the token it blames; the blamed bracket is set aside as having no partner and the
  pass runs again without it, until none is left; the rest pair up with a plain stack. So in
  `( ] )` the `]` is set aside and `(` pairs with `)`. `matchAt(code, cursor)` uses it: the
  character before the cursor if it is a bracket or a quote mark (a string token's first
  character, or its last when the token isn't `open`), else the one after; a quote mark's
  partner is the other end of its string token. Both are pure and tested in Node.
- **Marks are CodeMirror text marks.** After every change, the editor clears its rainbow marks
  and marks each paired bracket with `cm-rb-<depth mod 4>`. On `cursorActivity` and `focus` it
  replaces the cursor marks with `pair`/`nopair` from `matchAt`, and clears them on `blur` and
  while something is selected. `pair` is a light box; `nopair` an orange box with a wavy
  underline (the page's warning colour), so neither depends on colour alone.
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
