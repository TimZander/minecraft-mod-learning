# Tasks

## 1. Spec

- [x] 1.1 Proposal, deltas, design and tasks
- [x] 1.2 Pin the change (`npm run spec:pin -- keep-work-safe`) and see `bash scripts/sdd/check-specs.sh` pass
- [ ] 1.3 `/sdd:spec-review keep-work-safe`, findings fixed through the spec
- [ ] 1.4 Owner answers open questions 1–3 in `design.md`; each answer gets an ADR

## 2. Persistent storage

- [ ] 2.1 Browser bench check first, seen to fail: the first save on a page asks `navigator.storage.persist()` once; already granted or refused changes nothing else
- [ ] 2.2 `storage.js` asks on the first successful `set` of a page visit; the 2.1 check passes

## 3. Backup file

- [ ] 3.1 Unit tests first, seen to fail (`tests/backup.test.mjs`): make and read round trip; refusal of oversize, non-backup, unknown lesson or texture, oversize code, bad painting, empty or long name, `__proto__` keys
- [ ] 3.2 `site/js/backup.js` (make, read, apply to storage); the 3.1 tests pass
- [ ] 3.3 Bench checks first, seen to fail: Save a backup downloads a dated file; loading it into an empty browser brings back code, done marks, painting and name; declining changes nothing; a bad file is refused; HTML in code and name stays text
- [ ] 3.4 Home page buttons in `index.html` and `app.js`, with a line saying what the file holds; the 3.3 checks pass

## 4. Review link

- [ ] 4.1 Unit tests first, seen to fail (`tests/share.test.mjs`): review data round trip; only changed lessons; refusal of broken, oversize, decoded-oversize, unknown-lesson and wrong-type links
- [ ] 4.2 `makeReviewData` / `readReviewData` in `share.js`; the 4.1 tests pass
- [ ] 4.3 Bench checks first, seen to fail: Share for review copies a link (and the hand-copy box when the clipboard is refused); nothing changed says so; too big says so; the review page shows lessons in order with done marks and read-only code; the reviewer's own saved work is unchanged; reload shows the same; HTML stays text; broken and empty links say so
- [ ] 4.4 `site/review.html`, the home page button and the review page drawing in `app.js`; the 4.3 checks pass

## 5. Finish

- [ ] 5.1 `npm test` and `node tests/browser/smoke.mjs` pass (also with the CI headless shell)
- [ ] 5.2 `/sdd:conformance-review keep-work-safe`, findings routed through `/sdd:spec-fix`
- [ ] 5.3 ADRs for the decisions in `design.md` (persistent storage on first save, backup file, review page), added to the index
- [ ] 5.4 Owner UAT on the preview: one link, yes/no questions (save and load a backup, open a review link on another device)
