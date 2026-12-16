# Tasks

## 1. Spec

- [x] 1.1 Proposal, delta, design and tasks
- [x] 1.2 Pin the change and see `bash scripts/sdd/check-specs.sh` pass
- [x] 1.3 `/sdd:spec-review bracket-matching`, findings fixed through the spec (one round: no blockers, 5 should-fix and 3 consider, all taken)
- [ ] 1.4 Owner answers open questions 1 and 2 in `design.md` (an ADR)

## 2. Finding the partner

- [ ] 2.1 Unit tests first, seen to fail: `matchAt` on each scenario's code (a block, nested brackets, a quote mark's partner, the character before the cursor winning, a word, a bracket in a string and in a comment, a missing inner `}` pairing the outer ones, `( ] )`, a missing `}`, an extra `}`, an open string), and the syntax check's messages unchanged
- [ ] 2.2 `matchAt` in `check.js`, with `findShapeProblem` naming the token it blames; the 2.1 tests pass

## 3. Marking it

- [ ] 3.1 Bench checks first, seen to fail: clicking after a block's `{` marks it and its `}` and nothing else; arrow keys move the marks; a quote mark's pair; nothing in a word; a missing `}` shows the no-partner mark; selecting text and leaving the box clear the marks; the marked text is still the code as typed
- [ ] 3.2 Marking in `editor.js` and the two looks in `style.css`; the 3.1 checks pass

## 4. Finish

- [ ] 4.1 `npm test` and `node tests/browser/smoke.mjs` pass (also with the CI headless shell)
- [ ] 4.2 `/sdd:conformance-review bracket-matching`, findings routed through `/sdd:spec-fix`
- [ ] 4.3 An ADR if the design's decisions need one (the open question's answer gets one)
