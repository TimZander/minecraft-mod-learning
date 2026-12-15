# Design: Keep the learner's work safe, and let others review it

## Context

All work is in `localStorage` through `site/js/storage.js` (ADR 0005), under the keys
`mml:code:<n>`, `mml:done:<n>`, `mml:paint:<texture>`, `mml:paint-last` and `mml:name`. Share
links (`site/js/share.js`, ADR 0010) are deflated JSON in base64url after `#s=`, one lesson at a
time, checked as untrusted and loaded into the editor after asking. The site has no build step
and makes no third-party requests.

## Goals / Non-Goals

**Goals:**
- Make losing work less likely, and recoverable when it happens.
- Give a reviewer one link for all his work that can't touch the reviewer's own saved work.

**Non-Goals:**
- Any server, account or sync (ADR 0005 stands).
- Reviewer feedback, paintings on the review page, or downloading from the review page.

## Decisions

- **Ask for persistent storage on the first save, not on page load.**
  `storage.js`'s `set` writes first, then, for any key but `mml:paint-last`, calls
  `navigator.storage.persist()` once per page visit, after checking
  `navigator.storage.persisted()`, without awaiting it. Chrome and Edge answer silently from how much the site is
  used; Firefox shows a prompt. Asking only once he saves something means a visitor who only
  reads never sees a Firefox prompt. Rejected: asking on every page load (a prompt on first
  visit before he has anything to keep), and a button for it (one more thing for a child to
  remember).
- **The backup is one JSON file.** `mod-lessons-backup-YYYY-MM-DD.json` (the computer's local date), made with a Blob and a
  download link like the zip. Contents: `{ "kind": "mod-lessons-backup", "v": 1, "code": { "<n>":
  "<text>" }, "done": [n…], "paintings": { "<texture>": [256 cells] }, "name": "<text>" }`, with
  `name` left out when none is typed. `mml:paint-last` (which choice was last on screen) is left
  out: it isn't work. Rejected: a zip (more code for no gain) and putting it in the share link
  (too big, and a link is easy to lose).
- **Loading replaces everything (owner's answer, ADR 0018).** It keeps a copy of every
  `mml:code:`, `mml:done:`, `mml:paint:` key and `mml:name`, removes them, then writes the
  backup's. If a write fails it removes what it wrote and puts the copy back. Last it writes
  `mml:loaded` (a time stamp); every open page listens for the `storage` event on that key and
  reloads, so a lesson left open in another tab can't write its old code over the backup. A backup is a snapshot; merging
  would make "what's in this browser now" hard to predict.
- **A backup has no per-lesson code limit.** The editor has none, so a limit would make a
  backup the site can't load. Only the whole file's 1,000,000 characters limit it, and "Save a
  backup" refuses to make a bigger file rather than one that can't be loaded (conformance
  review R1).
- **The backup is checked as fully as a share link, all or nothing.** The file is read as text
  (refused over 1,000,000 characters before parsing), parsed, and checked against the lesson
  and texture lists and the share-link painting rule before any key is written. JSON keys are
  checked against those lists, so `__proto__` or other keys are refused, not copied. Code is
  only ever written to storage and later shown with `textContent` in the editor.
- **The review link is a new page, not the lesson page.** `site/review.html#r=<data>`, built by
  the same deflate and base64url code as share links, with its own reader
  (`readReviewData`) and the same limits (16,000 / 64,000, ADR 0014). Data:
  `{ "v": 1, "kind": "review", "code": { "<n>": "<text>" }, "done": [n…] }`. Only lessons whose
  saved code differs from the starter are included; a lesson with no saved code has none. The
  page draws each lesson's code with the same tokenizer as the editor into a `<pre>` (text
  only), so it reads like the editor but can't be typed into. It never calls `store`, so
  nothing in the reviewer's browser changes, and it leaves the hash in place so a reload or
  bookmark works; it redraws on `hashchange`, so a second link pasted into the same tab
  replaces the first. Rejected: reusing `#s=` links (they load into the reviewer's editor after a
  question and one lesson at a time) and a server-side page (no server).
- **The name and paintings stay out of the review link (owner's answers, ADR 0018).** The person
  sending the link is known to the reviewer; a name in a link travels wherever the link is
  forwarded (ADR 0009 keeps the name on his computer).
- **No trust note on the review page.** It can't download or send anything to a game, so the
  share-link warning about running shared code doesn't apply.

## Risks / Trade-offs

- [Firefox shows a "keep data" prompt a child may not understand] → It appears once, on his
  first save; declining changes nothing, and the backup file covers the rest.
- [A backup file holds his name] → It is his file on his computer; the home page says what the
  file holds (a requirement).
- [Seven long lessons pass 16,000 characters] → The page says so and points to per-lesson share
  links. Deflated starter-sized code is far below that.
- [A forwarded review link shows his code to anyone holding it] → It holds no name; the home
  page says that anyone with the link can read his code (a requirement).

## Migration Plan

None: new buttons and a new page; existing keys and share links are unchanged.

## Open Questions

None open. The owner answered all three on 2026-12-15 (ADR 0018): loading a backup replaces all
saved work, after asking; the review link holds neither his name nor his paintings.
