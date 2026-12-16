# Design: Show matching brackets and quote marks

## Context

The code box (`site/js/editor.js`) is a `<textarea>` with see-through text over a `<pre>` that
shows the same text coloured, one `<span>` per token from `tokenize()` (`site/js/highlight.js`).
`tokenize()` already tells code from strings and comments, and gives every bracket its own
one-character `punct` token.

## Goals / Non-Goals

**Goals:** show a bracket's or quote mark's partner as the cursor moves, and a missing partner
as a mistake.

**Non-Goals:** colouring by nesting depth; inserting closing brackets; marking while text is
selected.

## Decisions

- **Finding the partner is a pure function**, `matchAt(code, cursor)` in `check.js`,
  returning `[]`, `[{ at, kind: 'match' }, { at, kind: 'match' }]` or
  `[{ at, kind: 'nomatch' }]`. It is tested in Node like the tokenizer.
  - It picks the character before the cursor if it is a bracket in a `punct` token or a quote
    mark (a string token's first character, or its last when the token isn't `open`), else
    the character after.
  - Brackets pair up the way the syntax check reads them (conformance with the message, spec
    review A1). The check's bracket pass (`findShapeProblem`, which uses indentation to tell
    which bracket is missing) is changed to name the token it blames. `matchAt` runs it, sets
    that bracket aside as having no partner, and runs it again without it, until no bracket
    problem is left; the rest pair up with a plain stack. So in `( ] )` the stray `]` is set
    aside and `(` pairs with `)`, and in a block whose inner `{` lost its `}` the outer `{`
    pairs with the last `}`. Brackets in strings and comments never count.
  - A quote mark's partner is the other end of its string token; a token marked `open` (never
    closed) has none. Backtick strings work the same way.
- **Marking is drawn in the coloured layer.** `paint()` splits the token that holds a marked
  character into up to three spans, so the marked character gets its own `<span>` with class
  `pair` or `nopair` on top of its colour class. The text is still set with `textContent`, so
  nothing becomes HTML. `pair` draws a light box around the character; `nopair` an orange one
  with a wavy underline, so it doesn't depend on colour alone.
- **When it updates.** The editor recomputes the marks after `input`, `keyup`, `mouseup`,
  `focus` and the document's `selectionchange`, and clears them on `blur` and while text is
  selected. Only the marks
  change between keystrokes, so it repaints only when they differ.

## Risks / Trade-offs

- [Rhino and the browser disagree about some code] → Matching only reads `tokenize()`'s
  tokens, the same view of the code the colouring and the syntax check already use.
- [A very long script repainted on every cursor move] → Repainting happens only when the marks
  change, and lesson scripts are short.

## Open Questions

1. **Colour brackets by nesting depth too ("rainbow brackets")?** Assumption: no; the owner
   asked to see a bracket's partner, which marking does. It can be a later change.
2. **The mistake mark while typing.** A `(` or `'` he has just typed has no partner until he
   types it, so it shows the mistake mark for a moment. Assumption: show it anyway, in the
   orange the page already uses for warnings rather than red, so it reads as "not finished
   yet"; it is accurate, and it reminds him to close what he opened.
