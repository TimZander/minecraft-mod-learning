---
status: accepted
date: 2026-12-16
decision-makers: the owner
---
# The code box runs on CodeMirror 5, with matching and rainbow brackets

## Context and Problem Statement

The owner asked for highlighting of brackets, braces and quote marks, so that clicking next to
a bracket shows where its partner is, and then asked whether an existing editor library could do
it. ADR 0006 had chosen a small hand-written highlighter over a library. The site has no build
step and loads nothing from other servers (ADR 0003), so a library has to be copied into
`site/`.

## Considered Options

- Keep the hand-written editor and add matching to it (about 80 lines)
- CodeMirror 5, copied into `site/` (bracket matching, highlighting and editing built in; about
  450 KB; maintenance mode since CodeMirror 6)
- CodeMirror 6 or Monaco (need a build step)
- Prism or highlight.js (colour only, no editing or matching)

And two questions about the marks:

- A bracket just typed has no partner yet: show the no-partner mark (in orange), or only after
  the cursor moves
- Rainbow brackets (each nesting level its own colour, always shown): now, or later

## Decision Outcome

Chosen options: CodeMirror 5; the no-partner mark shows right away, in orange; rainbow brackets
now. The owner preferred an established editor over growing our own. Brackets still pair up the
way our syntax check reads them, so the marks and its message agree, which CodeMirror's own
matching addon wouldn't do.

### Consequences

- Good, because the editing (cursor, selection, undo, scrolling) is a well-tested library's.
- Good, because the marks and rainbow colours help the learner find missing brackets, his most
  common mistake.
- Bad, because each lesson page loads about 450 KB more, and CodeMirror 5 only gets fixes now.
- Supersedes ADR 0006.
