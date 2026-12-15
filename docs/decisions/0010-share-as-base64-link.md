---
status: accepted
date: 2026-12-11
decision-makers: the owner
---
# Share mods as a base64url link

## Context and Problem Statement

The owner asked for mods to be shareable with a base64 link, if possible. The site has no server or accounts (ADRs 0003, 0005).

## Considered Options

- The mod compressed and base64url-encoded in the link, after #
- The same, in the query string (?)
- Uploading the mod to storage and sharing a short link

## Decision Outcome

Chosen option: base64url after #, because it needs no server, and the browser never sends the part after # to the site, so shared code isn't logged by Cloudflare.

### Consequences

- Good, because sharing costs nothing and stores nothing.
- Bad, because links are long, and a link carries code that runs in the opener's game, so the site shows it as text and warns to trust the sender.
