# The code box on CodeMirror 5, with matching and rainbow brackets

## Why

The owner asked for syntax highlighting for brackets, braces and quote marks, so that when you
click next to a bracket you can see where its partner is. The learner's most common mistake is
a missing or extra bracket (the lessons nest `( )` inside `{ }` inside `( )`), and a long `})`
at the end of a script is hard to pair up by eye. Asked whether to use an existing editor
library, the owner chose CodeMirror 5 (ADR 0026, which supersedes ADR 0006).

## What Changes

- The code box is rebuilt on CodeMirror 5, copied into `site/vendor/codemirror/` with its
  licence: no build step, nothing loaded from other servers. Line numbers, Tab, Escape-then-Tab,
  colours, the syntax check's line mark and every rule for shared and loaded code stay as they
  are. New: Enter keeps the line's indent. If CodeMirror can't load, the old code box is used.
- When the cursor is right next to a bracket or a string's quote mark, the box marks it and its
  partner. Brackets pair up the way the syntax check reads them, so marks and message agree.
- A bracket or quote mark with no partner is marked as a mistake, in the page's orange, also
  right after he types it.
- Brackets are coloured by nesting depth ("rainbow brackets").

## Out of scope

- CodeMirror 6 or Monaco (both need a build step).
- Typing the closing bracket automatically.
- The review page, which keeps its own read-only colouring.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `script-editor`: the code box runs on CodeMirror 5, shows matching brackets and quote marks,
  and colours brackets by depth.

## Impact

- New `site/vendor/codemirror/` (CodeMirror 5.65.21: `codemirror.js`, `codemirror.css`, the
  JavaScript mode, `LICENSE`), about 450 KB, loaded only by lesson pages.
- `site/js/editor.js` (rebuilt on CodeMirror), `site/js/check.js` (pairing), the lesson pages,
  `site/style.css`.
- Tests: the browser bench reads and writes the code through CodeMirror instead of a textarea.
