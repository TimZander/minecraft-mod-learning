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
  ADR 0013); `test.yml` runs `npm test` on pull requests. `node tests/browser/smoke.mjs` is the browser bench.
- **Writing for the learner:** short sentences, one new idea at a time, and connect each idea to
  the Scratch block it resembles.
