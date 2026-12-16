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
  `deploy.yml` job log (no "alias URL" line means it went to production), or fetch the live
  site at https://minecraft.timzander.com, which the SDD environment allows. Pages serves
  `x.html` as `/x` with a 308 redirect; relative links and `#` hashes survive it.
- **Browser bench in CI:** CI's Chromium crashes when a page reads an OPFS handle back from
  IndexedDB, so the Send to game checks use a localStorage fake folder (ADR 0015). The
  preinstalled local Chromium doesn't crash; reproduce CI with
  `BENCH_BROWSER=/opt/pw-browsers/headless_shell_as_downloaded/chrome-headless-shell node tests/browser/smoke.mjs`.
- **Merges:** the owner authorizes each one. Merge with `gh api -X PUT .../pulls/<n>/merge`
  and pin `sha`.
- **sdd-checks:** ends in `startup_failure` on every PR (no job starts), so archive PRs need the
  owner's go-ahead until it is fixed.
- **Bench and editor:** the bench reads and writes code through CodeMirror (`box(page)` in
  `tests/browser/smoke.mjs`); `site/js/editor-plain.js` is the fallback textarea editor, used
  only when CodeMirror fails to load. Run a "before code" bench from a separate `git worktree`
  at `HEAD`; to run a subset, copy the bench to the scratchpad with an `ONLY` filter and
  absolute import paths (deleting temp files inside the repo trips a safety check).
- **`site/` file types:** only .html/.css/.js/.png/.json/.svg/.ico/.txt pass the static-site
  test, so a vendored README or LICENSE must be `.txt`.
- **OpenSpec limits:** a scenario can't be renamed inside a MODIFIED block, and requirement
  text must stay under 500 characters (split into ADDED requirements when it grows).
- **`check-specs.sh … | tail -1` hides the exit code:** check the exit status, not the tail.
