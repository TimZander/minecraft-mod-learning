---
status: accepted
date: 2026-12-12
decision-makers: the owner
---
# The owner keeps every assumption in the change's open questions

## Context and Problem Statement

`add-kubejs-learning-site` was built on five assumptions listed as open questions in its
`design.md`. The owner answered them on 2026-12-12, after trying the preview.

## Considered Options

For each question, keep the assumption or change it:

1. Share-link size: keep 16,000 characters of link data and 64,000 decoded, or change the numbers.
2. Lesson 7's share link: carry the current painting, or carry only the code.
3. Lesson 7's download: add every kept painting, or only the current one.
4. Laptop check: keep 1024 pixels wide with 16-pixel body text, or change the numbers.
5. Learner's computer: Windows (the guide's unzip steps for File Explorer), Mac, or both.

## Decision Outcome

Chosen option: keep all five assumptions as built, because they fit how the learner will use the
site: Windows, a laptop, links sent in chat, and a whole repainted set going into the game at once.

### Consequences

- Good, because the spec and code need no change beyond removing the "assumption" labels.
- Bad, because a Mac user gets only one sentence of unzip help; revisit if the learner changes
  computers.
