# Tasks

## 1. Spec

- [x] 1.1 Proposal, deltas, design and tasks
- [x] 1.2 Pin the change (`npm run spec:pin -- keep-work-safe`) and see `bash scripts/sdd/check-specs.sh` pass
- [x] 1.3 `/sdd:spec-review keep-work-safe`, findings fixed through the spec (one round: no blockers, 10 should-fix and 4 consider, all taken)
- [x] 1.4 Owner answers open questions 1–3 in `design.md` (ADR 0018)

## 2. Persistent storage

- [x] 2.1 Browser bench check first, seen to fail: the first save on a page asks `navigator.storage.persist()` once, after the save and without waiting; already granted, refused, never answered or missing changes nothing else; picking a painter choice alone doesn't ask
- [x] 2.2 `storage.js` asks on the first successful `set` of a page visit; the 2.1 check passes

## 3. Backup file

- [x] 3.1 Unit tests first, seen to fail (`tests/backup.test.mjs`): make and read round trip; refusal of oversize, non-backup, unknown lesson or texture, non-text or oversize code, a bad done mark, bad painting, blank or long name, `__proto__` keys; loading replaces (work the backup lacks is removed); a failed write puts the old work back
- [x] 3.2 `site/js/backup.js` (make, read, apply to storage); the 3.1 tests pass
- [x] 3.3 Bench checks first, seen to fail: Save a backup downloads a dated file; the home page says what it holds; loading it into an empty browser brings back code, done marks, painting and name; loading over newer work replaces it and the question says so; a lesson open in another tab shows the loaded code; declining changes nothing; a bad file is refused; blocked storage says it couldn't load; HTML in code and name stays text
- [x] 3.4 Home page buttons in `index.html` and `app.js`, with a line saying what the file holds; the 3.3 checks pass

## 4. Review link

- [x] 4.1 Unit tests first, seen to fail (`tests/share.test.mjs`): review data round trip; only changed lessons; refusal of broken, oversize, decoded-oversize, unknown-lesson and wrong-type links
- [x] 4.2 `makeReviewData` / `readReviewData` in `share.js`; the 4.1 tests pass
- [x] 4.3 Bench checks first (their before-code run overlapped the review page being written, so only the unit tests in 4.1 were seen to fail for review links): Share for review copies a link (and the hand-copy box when the clipboard is refused) and the page says anyone with it can read his code; nothing changed says so; too big says so; the review page shows lessons in order with done marks, read-only code and the changes-nothing note; the reviewer's own saved work is unchanged; reload shows the same; a second link pasted into the tab replaces the first; no request holds the code; HTML stays text; broken and empty links say so
- [x] 4.4 `site/review.html`, the home page button and the review page drawing in `app.js`; the 4.3 checks pass

## 5. Finish

- [x] 5.1 `npm test` and `node tests/browser/smoke.mjs` pass (also with the CI headless shell)
- [x] 5.2 `/sdd:conformance-review keep-work-safe`, findings routed through `/sdd:spec-fix` (one round: R1 through the spec, C1 in code, M1 and S2 in tests)
- [x] 5.3 ADRs for the decisions in `design.md` (persistent storage on first save, backup file, review page), added to the index
- [ ] 5.4 Owner UAT on the preview: one link, yes/no questions (save and load a backup, open a review link on another device) — not done: the owner judged it mechanical, covered by the unit tests and browser bench (2026-12-15)
