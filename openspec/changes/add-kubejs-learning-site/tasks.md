# Tasks

## 1. Spec

- [x] 1.1 Proposal, deltas, design and tasks
- [ ] 1.2 Generate `package-lock.json` with `npm install` and commit it
- [ ] 1.3 Pin the change: `npm run spec:pin -- add-kubejs-learning-site`
- [ ] 1.4 `bash scripts/sdd/check-specs.sh` passes
- [ ] 1.5 Owner answers the open questions in `design.md`; each answer gets an ADR
- [ ] 1.6 `/sdd:spec-review add-kubejs-learning-site`, findings fixed through the spec

## 2. Tests first

- [ ] 2.1 Zip writer: paths, bytes and CRC-32 of the output
- [ ] 2.2 Syntax checker: reports the error line, never runs the code
- [ ] 2.3 Lesson data: five lessons in order, every part present, every path under `kubejs/`
- [ ] 2.4 No file in `site/` references another host
- [ ] 2.5 See 2.1–2.4 fail before the code exists

## 3. Site

- [ ] 3.1 `site/style.css`, `site/app.js` (storage, done marks, prev/next)
- [ ] 3.2 `site/zip.js` and the editor (gutter, Tab, syntax check, Start over, Download)
- [ ] 3.3 `site/index.html` and `site/setup.html`
- [ ] 3.4 Lessons 1–5: pages, starter code, Scratch comparisons, challenges, texture
- [ ] 3.5 `npm test` runs the tests in CI

## 4. Review and UAT

- [ ] 4.1 `/sdd:conformance-review add-kubejs-learning-site`
- [ ] 4.2 UAT: each lesson's download works in Minecraft 1.21.1 + NeoForge + KubeJS
- [ ] 4.3 UAT: the learner can follow the setup guide and lesson 1 alone
