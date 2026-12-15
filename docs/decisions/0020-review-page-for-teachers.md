---
status: accepted
date: 2026-12-15
decision-makers: the owner
---
# A review link opens a read-only review page

## Context and Problem Statement

The owner wants the learner's teachers and parents to read his work. A lesson share link
(ADR 0010) holds one lesson and loads it into the reader's editor after a question, which is
wrong for someone who only wants to read.

## Considered Options

- One link to a new read-only page, `review.html#r=<data>`, with every changed lesson
- Reusing lesson share links, one per lesson
- A page on a server

## Decision Outcome

Chosen option: a read-only review page, because one link covers all his work and reading it can't
change anything saved in the reviewer's browser. It uses the share link's encoding and limits
(ADR 0014) and holds only changed code and done marks (ADR 0018). The page never touches
storage, keeps the link in the address bar so reload and bookmarks work, and redraws when a
second link is pasted into the same tab. There is no server, so ADR 0005 stands.

### Consequences

- Good, because a teacher needs nothing but the link.
- Bad, because seven long lessons can pass the 16,000-character limit; the page then says to
  share lessons one at a time.
