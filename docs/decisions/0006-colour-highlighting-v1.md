---
status: superseded by [0026](0026-code-box-on-codemirror-5.md)
date: 2026-12-11
decision-makers: the owner
---
# Colour the code in the editor from version 1

## Context and Problem Statement

The editor could be a plain text box or colour the code. The owner chose colours now. The no-build, no-CDN rule (ADR 0003) limits how.

## Considered Options

- A plain text box
- CodeMirror 6 (needs a bundler)
- A vendored CodeMirror 5
- A small hand-written highlighter laid over the text box

## Decision Outcome

Chosen option: a small hand-written highlighter, because the owner wanted colours, CodeMirror 6 needs a build step, and CodeMirror 5 is far more code than short lesson scripts need. Owner chose colours; the builder chose how.

### Consequences

- Good, because no dependency is added and the code stays readable.
- Bad, because there is no autocomplete or bracket matching.
