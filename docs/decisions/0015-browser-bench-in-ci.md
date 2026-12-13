---
status: accepted
date: 2026-12-12
decision-makers: the owner
---
# Run the browser bench in CI, with one pinned Playwright installed unsaved

Supersedes the "outside CI" part of [ADR 0012](0012-tests-with-node-test-and-a-browser-bench.md);
the unit tests stay as 0012 decided.

## Context and Problem Statement

ADR 0012 kept the Playwright bench (`tests/browser/smoke.mjs`: the editor, painter, share links,
attack links, the 1024-pixel check and the no-other-hosts check) out of CI, so a change that
breaks the page but not the modules was caught only when someone ran it by hand. The owner
asked on 2026-12-12 for it to run on every pull request.

## Considered Options

- A `browser` job in `test.yml` that installs one pinned Playwright with `npm install --no-save`
- Playwright as a devDependency in `package.json`
- Keep the bench outside CI

## Decision Outcome

Chosen option: a separate `browser` job with `playwright@1.63.0` installed unsaved, because
`package.json` and the unit-test job stay dependency-free (as ADR 0012 wanted), and the bench
runs beside the unit tests rather than after them.

### Consequences

- Good, because every pull request now checks the pages in a real browser, attack links included.
- Bad, because each run bills about 1–2 more minutes for the Chromium download.
- Bad, because the Playwright pin is a version number in a workflow, not a lock file; move it by
  hand.
- Neutral: the bench runs full Chromium (`channel: 'chromium'`, installed with `--no-shell`),
  not Playwright's headless shell. The shell crashes when a page reads a saved folder handle
  back from IndexedDB, which Send to game (ADR 0016) does; learners run full Chrome or Edge.
