# Tasks

## 1. Spec

- [x] 1.1 Proposal, delta, design and tasks
- [x] 1.2 Pin the change and see `bash scripts/sdd/check-specs.sh` pass
- [x] 1.3 `/sdd:spec-review` round 1 (as bracket-matching): no blockers, 5 should-fix and 3 consider, all taken
- [x] 1.4 Owner answers: CodeMirror 5, orange while typing, rainbow brackets (ADR 0026)
- [x] 1.5 `/sdd:spec-review codemirror-editor` round 2 (the scope changed): 1 blocker, 6 should-fix, 6 consider, all taken; round 3: 2 blockers, 6 should-fix, 2 consider, all taken; the three-round limit reached, no round 4 without the owner

## 2. Pairing

- [x] 2.1 Unit tests first, seen to fail: `pairBrackets` and `matchAt` on each scenario's code (a block, nested brackets, a quote mark's partner, before wins, a word, a bracket in a string and in a comment, a missing inner `}`, `( ] )`, a missing `}`, an extra `}`, `go(`, an open string, depths for `run(() => { go([1]) })`, untidy but correct code pairing fully, backtick quote marks); the syntax check's messages unchanged
- [x] 2.2 `pairBrackets` and `matchAt` in `check.js`, with `findShapeProblem` naming the token it blames; the 2.1 tests pass

## 3. CodeMirror

- [x] 3.1 Copy CodeMirror 5.65.21's four files into `site/vendor/codemirror/` with a README; a unit test that they are there, unchanged (checksums), with the licence, and that no lesson page loads anything from another host
- [x] 3.2 Bench first, seen to fail: the bench reads and writes code through CodeMirror; new checks for the marks (a block's pair and nothing else, arrow keys, a quote pair, nothing in a word, `go(` then `)`, selecting and leaving clear them), rainbow colours, CodeMirror loading from the site's host, Enter keeping the indent, Shift-Tab leaving backwards, typing `}` not re-indenting, the orange mark's contrast, and a page with CodeMirror blocked still editing and downloading
- [x] 3.3 `editor.js` on CodeMirror (today's editor kept as `editor-plain.js` for the fallback), the lesson pages loading it, the styles; every bench check passes

## 4. Finish

- [x] 4.1 `npm test` and `node tests/browser/smoke.mjs` pass (also with the CI headless shell)
- [x] 4.2 `/sdd:conformance-review codemirror-editor`, findings routed through `/sdd:spec-fix` (one round: R1 code, S1 spec then code, M1 C1 S2 S3 tests)
- [x] 4.3 ADR for the design's decisions if needed beyond ADR 0026 (none needed: 0026 records the choice; the rest is in the design)
