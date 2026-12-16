# Show matching brackets and quote marks in the code box

## Why

The owner asked for syntax highlighting for brackets, braces and quote marks, so that when you
click next to a bracket you can see where its partner is. The
learner's most common mistake is a missing or extra bracket (the lessons nest `( )` inside
`{ }` inside `( )`), and a long `})` at the end of a script is hard to pair up by eye.

## What Changes

- When the cursor is right next to a bracket (`( )`, `{ }`, `[ ]`), the code box marks that
  bracket and its partner.
- When the cursor is right next to a string's opening or closing quote mark, both quote marks
  are marked.
- A bracket or quote mark with no partner is marked as a mistake instead, and brackets pair up
  the way the syntax check reads them, so the marks and its message agree.
- Brackets and quotes inside comments, and brackets inside strings, are ignored.

## Out of scope

- Colouring brackets by how deeply they are nested (open question 1 in `design.md`).
- Typing a closing bracket automatically.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `script-editor`: the code box shows matching brackets and quote marks.

## Impact

- `site/js/check.js` (finding the partner), `site/js/editor.js` (marking it),
  `site/style.css`.
- Tests: `tests/check.test.mjs` or a new unit test, and the browser bench.
