---
status: accepted
date: 2026-12-11
decision-makers: the owner
---
# A plain static site on Cloudflare Pages

## Context and Problem Statement

The site has a handful of pages, an editor and a download. It has to be cheap to host and
easy to change.

## Considered Options

- Plain HTML, CSS and JavaScript in `site/`, no build step
- A framework with a build step (Vite or Astro)

## Decision Outcome

Chosen option: "Plain HTML, CSS and JavaScript in `site/`", because nothing in the first
version needs a framework, and Cloudflare Pages can serve the folder as it is, with no build
command.

### Consequences

- Good, because there is nothing to build or upgrade, and the code is readable by the learner.
- Bad, because shared page parts (header, navigation) are repeated or added by script.
