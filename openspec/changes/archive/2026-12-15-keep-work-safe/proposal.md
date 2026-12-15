# Keep the learner's work safe, and let others review it

## Why

Everything the learner makes lives only in one browser's storage (ADR 0005). Clearing the
browser, a full disk, or a new computer loses it, and the only copies are one-lesson share links
he has to remember to make. The owner also wants his teachers and parents to be able to read his
work, and a lesson share link is made for loading into someone's editor, one lesson at a time.

## What Changes

- The site asks the browser to keep its saved data, so the browser doesn't clear it by itself
  when the disk is nearly full.
- The home page gets **Save a backup**: one file with all his work (code for each lesson, done
  marks, paintings, name), and **Load a backup**, which puts a backup back after asking.
- The home page gets **Share for review**: one link that holds the code of every lesson he has
  changed and his done marks. It opens a new review page that shows the work read-only and
  changes nothing saved in the reviewer's browser.

## Out of scope

- Saving work on a server, accounts or syncing between computers (ADR 0005 stands).
- Comments or marks from the reviewer back to the learner.
- Showing paintings on the review page (open question 2 in `design.md`).

## Capabilities

### New Capabilities

- `work-backup`: keeping the learner's saved work: asking the browser to keep it, and saving and
  loading a backup file of all of it.

### Modified Capabilities

- `share-links`: adds a review link that carries all his changed lessons to a read-only review
  page. The existing one-lesson share link doesn't change.

## Impact

- `site/index.html`, `site/js/app.js`, `site/js/storage.js`, `site/js/share.js`, `site/style.css`.
- New `site/review.html` and `site/js/backup.js`.
- Tests: `tests/backup.test.mjs`, `tests/share.test.mjs`, and the browser bench.
- No new dependencies, hosts or server.
