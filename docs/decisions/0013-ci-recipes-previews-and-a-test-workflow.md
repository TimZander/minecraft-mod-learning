---
status: accepted
date: 2026-12-12
decision-makers: the owner (asked for ci-recipes "where appropriate"); the builder (Claude) chose where
---
# Previews from TimZander/ci-recipes; production deployed by a workflow after the tests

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

For production:

- A direct-upload Pages project, deployed by `deploy.yml` on `main` after the tests
- A Git-connected Pages project, which Cloudflare deploys from `main` by itself
- Staying on the Cloudflare Worker that was first made by mistake (`nameless-star-c37a`)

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

### The owner's answers (2026-12-12)

- The site is a Cloudflare **Pages** project, not Git-connected (the first attempt became a
  Worker by mistake). Project name: `minecraft-mod-learning`. ci-recipes supports Pages only,
  which is another reason not to stay on the Worker.
- The owner adds the repository secrets `CLOUDFLARE_API_TOKEN` (Account → Cloudflare Pages →
  Edit) and `CLOUDFLARE_ACCOUNT_ID`. No GitHub environment is needed: ci-recipes' workflows
  take plain repository secrets.
- Production: `deploy.yml` runs `npm test` on each push to `main`, then uploads `site/` with
  `wrangler pages deploy site --branch=main`, the same pinned wrangler as the previews. It is
  serialised and never cancelled. `test.yml` no longer runs on `main`, so the tests run once
  per merge.

### Consequences

- Good, because every pull request gets a preview link for UAT, and nothing to build means
  each preview bills about a minute.
- Good, because the tests bill about a minute and run without secrets.
- Bad, because the previews and the deploy fail until the two secrets exist.
- Bad, because ci-recipes has no production workflow, so `deploy.yml` copies its rules by
  hand; `tests/workflows.test.mjs` guards them.
