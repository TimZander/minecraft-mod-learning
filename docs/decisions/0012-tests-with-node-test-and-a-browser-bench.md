---
status: superseded by ADR 0015 (CI part only)
date: 2026-12-12
decision-makers: the builder (Claude), within the owner's "node --test, no dependencies" rule
---
# Unit tests with node --test; a Playwright browser bench outside CI

## Context and Problem Statement

The owner asked for tests with `node --test` and no dependencies, run in CI next to
`sdd-checks`. The site is plain browser JavaScript with no build step, so the tests need to
import the same files the browser loads. Some rules (the page layout at 1024 px, the editor,
share links opened in a real page) can only be seen in a browser.

## Considered Options

- Site code as ES modules, with `site/package.json` saying `"type": "module"` so Node loads
  them as they are; DOM-free logic in its own modules (`zip.js`, `highlight.js`, `check.js`,
  `share.js`, `painter-core.js`, `lessons.js`)
- Classic scripts that attach to `window`, loaded into Node with `vm`
- A browser test runner (Playwright Test) in CI

## Decision Outcome

Chosen option: ES modules plus a browser bench, because Node and the browser then run the same
files with nothing in between, and CI needs no installs. The browser checks live in
`tests/browser/smoke.mjs`, run by the builder with the Playwright and Chromium already in the
cloud session (`node tests/browser/smoke.mjs`). It also takes the 1024 px measurements, which
the UAT rule says are the builder's job, not the owner's.

### Consequences

- Good, because `npm test` needs only Node, and CI bills about a minute.
- Good, because the attack links for share links are tried in a real page, not only in unit
  tests.
- Bad, because the browser bench doesn't run in CI, so a change that breaks the page but not
  the modules is caught only when someone runs the bench. Adding it to CI later means
  installing Playwright there, a dependency the owner ruled out for now.
- Bad, because `site/package.json` is served publicly. It holds nothing but `"type": "module"`.
