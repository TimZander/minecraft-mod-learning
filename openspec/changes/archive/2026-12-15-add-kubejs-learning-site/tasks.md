# Tasks

## 1. Spec

- [x] 1.1 Proposal, deltas, design and tasks
- [x] 1.2 Generate `package-lock.json` with `npm install` and commit it
- [x] 1.3 Pin the change: `npm run spec:pin -- add-kubejs-learning-site`
- [x] 1.4 `bash scripts/sdd/check-specs.sh` passes
- [x] 1.5 Owner answers the first open questions in `design.md`; each answer gets an ADR (0004–0010)
- [x] 1.5a Owner answers the remaining open questions 1–5 in `design.md` (share-link size, sharing paintings, which paintings download, laptop size, which computer)
- [x] 1.6 `/sdd:spec-review add-kubejs-learning-site`, findings fixed through the spec

## 2. Tests first

- [x] 2.1 Zip writer: paths, bytes and CRC-32 of the output
- [x] 2.2 Syntax checker: reports unclosed brackets and strings with their line, never runs the code
- [x] 2.3 Lesson data: seven lessons in order, every part present, every path under `kubejs/`, lesson 3's embedded texture matches the committed PNG, and every starter line uses an explained idea or has a comment
- [x] 2.4 No file in `site/` loads anything from another host (plain links out allowed)
- [x] 2.5 Share links: round trip (code, texture, painting), broken, cut-off, wrong-lesson, oversize-link, oversize-code and bad-painting links refused, HTML stays text
- [x] 2.6 Tokenizer colours comments, strings, numbers and keywords; the Rhino check flags backticks, `class`, `async`, `await` and `?.` outside strings and comments
- [x] 2.7 Painter output is a 16x16 PNG at the vanilla texture's path; the download holds every kept painting and nothing for unpainted choices
- [x] 2.8 See 2.1–2.7 fail before the code exists

## 3. Site

- [x] 3.1 `site/style.css`, `site/app.js` (storage, done marks, prev/next)
- [x] 3.2 `site/zip.js` and the editor (colours, gutter, Tab, syntax check, Start over, Download)
- [x] 3.3 `site/index.html` (with the name box) and `site/setup.html`
- [x] 3.4 Lessons 1–7: pages, starter code, Scratch comparisons, challenges with one hint, texture
- [x] 3.4a Pixel painter for lesson 7 (choices keep their paintings, Clear asks first)
- [x] 3.4b Share and open share links (always ask, drop `#s=` after, copy-by-hand fallback)
- [x] 3.5 `npm test` runs the tests in CI
- [x] 3.6 Bench: every page at 1024 px wide has no sideways scroll and body text ≥ 16 px
- [x] 3.7 Setup guide's unzip steps, linked from each lesson's in-game steps

## 4. Review and UAT

- [x] 4.1 `/sdd:conformance-review add-kubejs-learning-site`
- [x] 4.1a `/security-review` and an attack test on share links (they carry untrusted code)
- [ ] 4.2 UAT: each lesson's download works in Minecraft 1.21.1 + NeoForge + KubeJS — not done: owner deferred the in-game run of the lessons; setup guide, test mod and Send to game confirmed on a real computer 2026-12-15
- [ ] 4.3 UAT: the learner can follow the setup guide and lesson 1 alone — not done: owner deferred; the owner and learner followed the setup guide together 2026-12-15

## 5. Owner additions (2026-12-13)

- [x] 5.1 Setup guide links to the CurseForge app, Minecraft Java Edition and KubeJS
- [x] 5.2 Setup guide's test mod (a hello that already works), downloaded from the guide
- [x] 5.3 Lesson 1 starts from the test mod and asks him to change it
- [x] 5.4 Conformance review of section 5
- [x] 5.5 Send to game on every lesson and the test mod (Chrome and Edge; others keep Download)
- [x] 5.6 Setup guide and lesson steps say to press Send to game, or Download and unzip
- [x] 5.7 Conformance fixes: Send needs a `mods` folder, a failing saved folder is forgotten, Send warns about mistakes
