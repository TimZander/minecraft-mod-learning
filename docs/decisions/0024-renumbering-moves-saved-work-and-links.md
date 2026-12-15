---
status: accepted
date: 2026-12-15
decision-makers: the owner
---
# Renumbering lessons moves saved work once, and old links and backups follow their lesson

## Context and Problem Statement

Adding lessons 2–4 (ADR 0021) moves today's lessons 2–7 to 5–10. Saved code and done marks,
share links, review links and backup files all carry lesson numbers.

## Considered Options

- Move saved work once per browser, and read old links and backups with the new numbers
  (a version field: 1 is the old numbering, 2 the new)
- Refuse old links and backups, and start saved lessons 2–7 afresh
- Keep the old numbers and add the new lessons at the end (the owner chose the new order)

## Decision Outcome

Chosen option: move and map, because nothing the learner made before the change is lost.

- The move runs on the home page and lesson pages before anything reads storage (never on the
  review page, which changes nothing saved). It saves the old values in one record, rewrites
  from it, then sets a marker, so a move cut short is finished by the next page; if it can't
  finish, pages leave lesson work alone and say the browser isn't saving.
- New share links, review links and backups are version 2. Version 1 is read with lessons 2–7
  as 5–10; a version-1 lesson over 7 is refused. A share link opened on another lesson's page
  (an old link on its old page, or any wrong page) says which lesson it is for and links there.
- The move and the nudge's "go on anyway" don't ask the browser to keep the site's data.

### Consequences

- Good, because old work, links and backups keep working.
- Bad, because a learner who already sent today's lessons 2–7 to his game keeps their old script
  files next to the renumbered ones; the owner says only lesson 1 was sent.
