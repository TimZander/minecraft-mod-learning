---
status: proposed
date: 2026-12-12
decision-makers: the owner (asked for ci-recipes "where appropriate"); the builder (Claude) chose where
---
# Pull request previews from TimZander/ci-recipes, and tests in their own workflow

## Context and Problem Statement

The owner asked to use his CI recipes repository (TimZander/ci-recipes) where appropriate.
ci-recipes offers Cloudflare Pages previews for pull requests (`pr-<n>`), for `preview/**`
branches (`pv-<hash>`) and their teardown, as reusable workflows pinned to one commit. Tests
stay in each repository. The UAT rule wants a check to be one link, and every lesson's UAT
starts from the site.

## Considered Options

- ci-recipes' preview, branch-preview and teardown workflows, plus a repository `test.yml`
- Cloudflare's own Git-integration previews, with no workflow
- No previews: UAT from a local copy of the site

## Decision Outcome

Chosen option: ci-recipes plus `test.yml`, because it gives each pull request one preview
link with one comment, deploys alongside the tests rather than after them, and cleans up when
the pull request closes, all from rules kept once in ci-recipes (its `STANDARD.md`).

- `preview.yml`, `branch-preview.yml`, `preview-teardown.yml`: written by `/ci:init`, pinned
  to ci-recipes `83bef8ee1c7390947550ad32d0a99ec7a8999347`, wrangler `4.173.1` (the newest on
  npm on 2026-12-12), project `minecraft-mod-learning` (assumed: see below), `directory: site`
  and `build-command: 'true'`, since there is nothing to build (ADR 0003).
- `test.yml`: `npm test` on pull requests and on `main`, no installs, actions pinned to SHAs.
  It skips pull requests that change only `openspec/`, `docs/`, `.claude/` or root `*.md`,
  which no test reads; spec checks stay in the unfiltered `sdd-checks`.
- `tests/workflows.test.mjs` guards this wiring.

### Open points for the owner

- The workflows need the repository secrets `CLOUDFLARE_API_TOKEN` (scope: Pages Edit) and
  `CLOUDFLARE_ACCOUNT_ID`. Until they exist, the preview job fails; the tests don't need them.
- The Pages project name `minecraft-mod-learning` is a guess.
- Production: CLAUDE.md says Cloudflare Pages serves `site/` from `main` with no build
  command (Git integration). ci-recipes previews use wrangler direct uploads, and its
  standard deploys production only after the tests pass. Whether this project is (or should
  become) a direct-upload project with a production deploy workflow gated on `test.yml` is the
  owner's call; this record stays `proposed` until then.

### Consequences

- Good, because every pull request gets a preview link for UAT, and nothing to build means
  each preview bills about a minute.
- Good, because the tests bill about a minute and run without secrets.
- Bad, because the previews fail until the owner adds the two secrets and confirms the
  project.
