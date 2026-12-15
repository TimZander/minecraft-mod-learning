# CLAUDE.md

Guidance for agents working in this repository.

## Spec-driven workflow

@.claude/sdd-workflow.md

## Project

A learning site that teaches a 10–13-year-old (who knows some Scratch) to program by writing
Minecraft mods as KubeJS scripts. The owner is a parent; the learner is his son.

- **Target game setup:** Minecraft Java 1.21.1, NeoForge, KubeJS 2101.7.x, installed through the
  CurseForge app.
- **Site:** plain static HTML/CSS/JS in `site/`. No build step, no framework, no CDN or other
  third-party requests. A direct-upload Cloudflare Pages project (`minecraft-mod-learning`)
  serves it; `deploy.yml` uploads `site/` from `main` after the tests pass (no build).
- **CI:** pull request previews come from TimZander/ci-recipes (its `STANDARD.md` is the rule;
  ADR 0013); `test.yml` runs `npm test` on pull requests. `test.yml` also runs the browser bench, `node tests/browser/smoke.mjs` (ADR 0015).
- **Writing for the learner:** short sentences, one new idea at a time, and connect each idea to
  the Scratch block it resembles.

## Agent gotchas

- **Deploys:** the cloud proxy blocks `pages.dev` and `workers.dev`. Verify a deploy from the
  `deploy.yml` job log instead: no "alias URL" line means it went to production.
- **Browser bench in CI:** CI's Chromium crashes when a page reads an OPFS handle back from
  IndexedDB, so the Send to game checks use a localStorage fake folder (ADR 0015). The
  preinstalled local Chromium doesn't crash; reproduce CI with
  `BENCH_BROWSER=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell node tests/browser/smoke.mjs`.
- **Merges:** the owner authorizes each one. Merge with `gh api -X PUT .../pulls/<n>/merge`
  and pin `sha`.
- **sdd-checks:** ends in `startup_failure` on every PR (no job starts), so archive PRs need the
  owner's go-ahead until it is fixed.
