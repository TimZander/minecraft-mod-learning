## 1. Spec

- [x] 1.1 Pin the deltas and pass `bash scripts/sdd/check-specs.sh --worktree`
- [x] 1.2 `/sdd:spec-review concept-explanations` (at most 3 rounds)

## 2. Tests first (seen to fail)

- [x] 2.1 `tests/lessons.test.mjs`: every idea has a longer explanation and an example; lesson 3's
  fixed-number steps; no random in lesson 3;
  lesson 8's Explore more
- [x] 2.2 `tests/browser/smoke.mjs`: Tell me more opens and closes; the Concepts page lists every
  idea with its lesson link, and is linked from home and lessons; the section bar links every
  present part, stays on top, and fits 1024 px and 375 px without sideways scrolling

## 3. Content

- [x] 3.1 Write `more` and `example` for every idea in `site/lessons/lessons.js`
- [x] 3.2 Lesson 3's fixed-number steps
- [x] 3.3 Lesson 8's Explore more about its equation, with a random try

## 4. Pages

- [x] 4.1 "Tell me more" on idea cards (`site/js/app.js`, `site/style.css`)
- [x] 4.2 `site/concepts.html` and its drawing code; links from home and lessons
- [x] 4.3 The section bar

## 5. Review and record

- [x] 5.1 `/sdd:conformance-review concept-explanations`
- [x] 5.2 ADR 0027 with the owner's answers of 2026-12-16, indexed in `docs/decisions/README.md`

## 6. Owner checks

- [ ] 6.1 Owner looks at the preview: Tell me more, the Concepts page, the section bar on a phone
- [ ] 6.2 Owner's in-game check: lesson 3's `messages[5]` step shows `null` in chat
- [ ] 6.3 Owner's in-game check: lesson 8's random-height try makes diamonds land one after another
