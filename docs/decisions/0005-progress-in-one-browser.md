---
status: accepted
date: 2026-12-11
decision-makers: the owner
---
# Keep progress in one browser, with no account

## Context and Problem Statement

Done marks, edited code, paintings and the learner's name need to be kept somewhere.

## Considered Options

- One browser on one computer (localStorage)
- Saved across computers (needs storage on Cloudflare and some kind of sign-in)
- An export and import file

## Decision Outcome

Chosen option: "One browser on one computer", because the learner uses one computer, and it needs no server or account.

### Consequences

- Good, because there is nothing to host or secure.
- Bad, because clearing the browser's data loses his progress; share links are a way to keep a copy.
