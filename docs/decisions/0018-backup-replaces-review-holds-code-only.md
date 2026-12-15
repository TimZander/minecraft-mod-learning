---
status: accepted
date: 2026-12-15
decision-makers: the owner
---
# Loading a backup replaces all work; a review link holds code and done marks only

## Context and Problem Statement

`keep-work-safe` adds a backup file and a review link for teachers and parents. Its `design.md`
left three open questions, which the owner answered on 2026-12-15 before the spec review.

## Considered Options

1. Loading a backup: replace all saved work with the backup's, or merge it lesson by lesson.
2. His name in the review link: leave it out, or include it so the page says whose work it is.
3. Paintings on the review page: code and done marks only, or show each painting as a picture.

## Decision Outcome

Chosen option: replace all; no name; code and done marks only, because:

1. A backup is a snapshot, so after loading the browser holds exactly what the backup holds.
   Merging would make what ends up in the browser hard to predict.
2. The reviewer knows who sent the link, and a name in a link travels wherever the link is
   forwarded (ADR 0009 keeps the name on his computer).
3. Code is what a reviewer reads. Paintings would make the link bigger and the page more work.

### Consequences

- Good, because the spec and design need no change beyond removing the "assumption" labels.
- Bad, because loading an old backup forgets newer work; the site asks before it loads.
- Bad, because a teacher with links from many students has to note whose each one is.
