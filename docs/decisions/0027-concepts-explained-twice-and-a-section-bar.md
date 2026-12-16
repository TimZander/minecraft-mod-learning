---
status: accepted
date: 2026-12-16
decision-makers: the owner
---
# Ideas are explained on the lesson and on a Concepts page; lessons get a section bar; lessons 3 and 8 get hands-on tries

## Context and Problem Statement

Each idea card was one or two sentences, with nowhere to read more and no place to look an
idea up later. Long lessons were hard to move around in. Lesson 3 brought in lists and
`next = next + 1` without letting the learner try a list position by hand. The owner also
wanted the learner to play with equations, using random numbers once they had been taught.

## Considered Options

- Where the longer explanations go: on each lesson only ("Tell me more"); on a Concepts page
  only; **both, drawn from the same text**.
- Moving inside a lesson: nothing; a table of contents at the top; **a slim sticky bar**.
- Lesson 3: **numbered "try a fixed number" steps** (`messages[1]`, `[0]`, `[5]`); a random
  preview there too (rejected: random belongs to lesson 4).
- Lesson 8's equation play: **in this change, as an "Explore more"**; in this change as a
  numbered step; a follow-up change.

## Decision Outcome

The owner's answers of 2026-12-16:

1. Both places: a "Tell me more" toggle on each idea card, with a longer, age-appropriate
   explanation and a small example, and a Concepts page listing every idea, linking back to its
   lesson. One `more` and `example` per idea feeds both, so they can't disagree.
2. A slim sticky bar at the top of each lesson linking Goal, Ideas, How it works, Code, Try it,
   Challenge and Explore more, fitting 1024 px and 375 px. Its links scroll without changing
   the address, so a share link's `#s=` and the Back button are left alone.
3. Lesson 3 explains lists and `next = next + 1` in its "Tell me more", and adds steps trying
   `messages[1]`, `messages[0]` and `messages[5]` (past the end: the chat shows `null`) before
   putting `messages[next]` back. Random stays in lesson 4.
4. Lesson 8 "Item rain" gets an extra-credit "Explore more" about its equation `i - 5`: a wider
   spread, a diagonal line, a slope, and random drop heights. The owner asked that the
   math-heavy lesson use random numbers, and only after they've been taught: lesson 4 comes
   first, and the text says so.

### Consequences

- Good, because a learner who didn't get an idea the first time can read more where he is, and
  find it again later on one page.
- Good, because a test checks every explanation and example against every challenge's answer
  pattern (ADR 0021), so the Concepts page gives no challenge away.
- Bad, because 18 longer explanations are more text to keep right as lessons change.
- Neutral: `messages[5]` showing `null` comes from reading KubeJS's source, not from a game; the
  owner's in-game check confirms it.
