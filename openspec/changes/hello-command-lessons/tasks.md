# Tasks

## 1. Spec

- [x] 1.1 Proposal, deltas, design and tasks
- [x] 1.2 Pin the change and see `bash scripts/sdd/check-specs.sh` pass
- [x] 1.3 `/sdd:spec-review hello-command-lessons`, findings fixed through the spec (three rounds, the limit: 3 blockers in rounds 1–2, none in round 3; every finding taken)
- [x] 1.4 Owner answers open question 1 in `design.md` (ADR 0022)

## 2. Renumbering what he has saved, shared and backed up

- [x] 2.1 Unit tests first, seen to fail: version-1 share, review and backup data read with lessons 2–7 as 5–10; a version-1 lesson link on its old page is refused as another lesson's and reports its new lesson; version-1 data naming a lesson over 7 is refused; new data is version 2; the storage move (old keys move once, the marker is set, a new browser moves nothing, a move cut short is finished from its record, a record that can't be written changes nothing, a move that can't finish makes pages treat lesson work as blocked, the move doesn't ask the browser to keep data, the review page doesn't move anything); a lesson share link for another lesson names that lesson, and one naming a lesson the site doesn't have is broken with no link
- [x] 2.2 `share.js`, `backup.js` and the storage move; the 2.1 tests pass
- [x] 2.3 Bench checks first, seen to fail: old saved recipe opens as lesson 5 and old done mark shows on lesson 6; an old wand link on lesson 4 says it didn't work here, points to lesson 7, clears the address bar and changes nothing; following it loads; an old review link shows the recipe under lesson 5; a new lesson-8 link pasted on lesson 2 names and links lesson 8; a review link opened first after the change leaves the reviewer's old keys alone; an old backup loads into the new numbers
- [x] 2.4 The moved-link note in `app.js`; the 2.3 checks pass

## 3. Ten lessons

- [x] 3.1 Lesson data tests first, seen to fail: ten lessons in order with the new titles; lessons 2–4 share `lesson2_hello.js`; lesson 2's starter makes `/hello` and its steps say `/reload` then `/hello` and never to leave; lesson 3's starter has a list of three or more messages and goes back to the first; lesson 4's starter picks at random; no starter matches an earlier challenge's answer pattern; no idea name repeats; lessons 8, 9 and 10's explanations name lessons 3, 4 and 3; lesson 2 has one idea and a challenge asking for a second command; lesson 3 explains `.length`; lessons 3 and 4's steps say `/reload` then `/hello` and never to leave; lessons 1–4 have an Explore more part with a link; every starter line is explained or commented; lessons 2–4's starters, run with a stand-in command and player, say the right messages (lesson 3 wraps after three, lesson 4 gives at least two different messages in 20 runs)
- [x] 3.2 Lessons 2–4 in `lessons.js`, today's 2–7 renumbered to 5–10 with their file names, lesson 8, 9 and 10 idea cards and explanations, Explore more for lessons 1–4; pages `8.html`–`10.html`; the home page list; the 3.1 tests pass
- [x] 3.3 Next-step text: tests first that a command script says `/reload` then each command it makes (`/hello`, and `/bye` when added) and not to leave the world, that a script also using `PlayerEvents.loggedIn` still says to rejoin, and that a startup script says to restart before the commands; then `send.js`
- [x] 3.4 Bench checks first, seen to fail: home page lists ten lessons; every lesson page has its parts in order (Explore more last on 1–4); lesson 2's send names `/hello`; old bench checks moved to the new numbers
- [x] 3.5 Draw Explore more in `app.js`; the 3.4 checks pass

## 4. The nudge

- [x] 4.1 Bench checks first, seen to fail: lesson 3 with lesson 2 not done shows the note with a link to lesson 2 and works; going on hides it, also on reopening, and doesn't ask the browser to keep data; lesson 2 done shows no note; lesson 1 never shows one; blocked storage shows none
- [x] 4.2 The note in `app.js`; the 4.1 checks pass

## 4b. Setup guide

- [x] 4b.1 A setup-guide test first, seen to fail: the Send to game paragraph says to pick the profile folder with a grown-up the first time; then the wording in `setup.html`

## 4c. Source link and README

- [x] 4c.1 A static-site test first, seen to fail: the home page links to the GitHub repository; then the link in `index.html`
- [x] 4c.2 `README.md`: what the site is, the live address, how to run it and its tests, how changes are made (specs, ADRs), and how it deploys

## 5. Finish

- [x] 5.1 `npm test` and `node tests/browser/smoke.mjs` pass (also with the CI headless shell)
- [x] 5.2 `/sdd:conformance-review hello-command-lessons`, findings routed through `/sdd:spec-fix` (one round: M1, C2 tests; C3, S1 code; C1 is task 6.2)
- [x] 5.3 ADRs for the design's decisions (basicPublicCommand and `/reload`, one shared /hello file, renumbering with version 2), added to the index

## 6. Owner check

- [ ] 6.1 The builder checks the preview first: lesson 2 opens, Send to game is there, the home page lists ten lessons — not done: the proxy here blocks pages.dev; the browser bench and CI cover the same pages
- [ ] 6.2 In the game, one question: on the preview's lesson 2, press Send to game, type `/reload` and then `/hello` without leaving the world. Does the chat show the message? — not done: the owner can't play now and chose to merge first (2026-12-15); he checks it next time he plays, and a no goes through a spec fix
