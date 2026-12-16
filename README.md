# Mod Lessons: learn to code by making Minecraft mods

A free learning site that teaches a 10–13-year-old who knows some Scratch to program in real
JavaScript, by writing Minecraft mods as [KubeJS](https://kubejs.com) scripts.

**Live site:** https://minecraft.timzander.com

The old address, https://minecraft-mod-learning.pages.dev, serves the same site. Saved work is
kept per address: to move it, press **Save a backup** on the old address's home page, then
**Load a backup** on the new one.

## What's on the site

- **A setup guide** that installs Minecraft Java 1.21.1 with NeoForge and KubeJS 2101.7 through
  the CurseForge app, and checks it with a mod that already works.
- **Ten short lessons.** Each teaches one or two ideas, shows the Scratch block each idea is
  like, and ends with something new in the game:
  1. Say hello
  2. Your own command
  3. A list of messages
  4. A surprise message
  5. Your own recipe
  6. Make an item
  7. Magic wand
  8. Item rain
  9. Mob drops
  10. Repaint Minecraft
- **Tell me more and a Concepts page.** Each idea has a longer explanation with a small example,
  on its lesson and on one page listing every idea. A bar at the top of each lesson jumps to
  its parts.
- **An editor in the page** that colours the code, finds syntax mistakes before they reach the
  game, and offers **Download** (a zip to unzip into the profile folder) and, in Chrome and
  Edge, **Send to game** (writes the files straight into the profile folder).
- **A pixel painter** for giving vanilla items and blocks a new look.
- **Sharing:** a link for one lesson's mod, a read-only review link with all the learner's work
  for a teacher or parent, and a backup file to keep everything or move it to another computer.

There are no accounts and no server: work is saved in the learner's own browser, and shared
work travels inside the link itself.

## Running it

The site is plain HTML, CSS and JavaScript in `site/`, with no build step and nothing loaded
from other servers. Serve the folder with any static file server, for example:

```sh
python3 -m http.server --directory site 8080
```

and open http://localhost:8080.

## Tests

```sh
npm ci                          # the pinned OpenSpec CLI, for the spec checks
npm test                        # unit tests (node --test, no other dependencies)
node tests/browser/smoke.mjs    # browser bench: drives every page in Chromium with Playwright
```

The bench needs Playwright and a Chromium build on the machine. CI runs both on every pull
request (`.github/workflows/test.yml`).

## How changes are made

This repository uses spec-driven development with [OpenSpec](https://github.com/Fission-AI/OpenSpec):

- `openspec/specs/` holds what the site must do, one folder per capability. It is the source
  of truth: code implements it.
- Each change starts as a proposal in `openspec/changes/<name>/` (proposal, spec deltas, design
  and tasks), is reviewed, then built test-first. After it merges it is archived into the specs.
- `docs/decisions/` records each decision as an ADR (why one option won over the others).
- `.claude/sdd-workflow.md` describes the whole flow, and `openspec/conventions.md` how specs
  are written.

## Deploying

Pull requests get a preview on Cloudflare Pages. When a change merges to `main`, `deploy.yml`
runs the tests and uploads `site/` to the Cloudflare Pages project `minecraft-mod-learning`.

## Writing for the learner

Short sentences, one new idea at a time, and every idea tied to the Scratch block it resembles.
A lesson's starter code never gives away an earlier lesson's challenge.
