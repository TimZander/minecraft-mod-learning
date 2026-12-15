---
status: accepted
date: 2026-12-15
decision-makers: the owner
---
# "Explore more" links to the KubeJS wiki

## Context and Problem Statement

`hello-command-lessons` gives lessons 1–4 an "Explore more (extra credit)" part, listing more
things to try (each checked in the KubeJS source) and linking to where to read more. Its
`design.md` left open which reference to link to. The owner answered on 2026-12-15.

## Considered Options

- The KubeJS wiki, https://kubejs.com (the only reference address the KubeJS source confirms),
  with ProbeJS named as a next step
- ProbeJS and VS Code (complete autocomplete, but needs a code editor set up)
- No link: the checked list in the page only

## Decision Outcome

Chosen option: the KubeJS wiki, because it is the official reference and readable without
setting anything up. ProbeJS is named as a next step for when he wants a code editor.

### Consequences

- Good, because the link is the project's own site and needs nothing installed.
- Bad, because the wiki is incomplete for 1.21 events, so the page's own checked list stays the
  reliable part.
