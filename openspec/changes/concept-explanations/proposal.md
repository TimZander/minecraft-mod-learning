## Why

The idea cards on each lesson are one or two sentences. A 10–13-year-old who didn't get it the
first time has nowhere to read more, and no single place to look an idea up again later. Long
lessons are also hard to move around in. And lesson 3 introduces lists and `next = next + 1`
quickly, without letting him poke at a list position by hand before the counter does it for him.

The owner decided all of this on 2026-12-16 (ADR 0027).

## What Changes

- Every idea card gets a **"Tell me more"** button that opens a longer explanation, in short
  sentences, with a small code example.
- A new **Concepts page** lists every idea of every lesson, in lesson order, with its Scratch
  block, its longer explanation and a link to the lesson that teaches it. The home page and every
  lesson link to it.
- Each lesson gets a slim **section bar** that stays at the top while scrolling, linking to Goal,
  Ideas, How it works, Code, Try it, Challenge and (where there is one) Explore. It fits a 1024 px
  laptop and a 375 px phone without sideways scrolling.
- Lesson 3 gets **"try a fixed number"** steps: `messages[1]`, `messages[0]`, then
  `messages[5]` (past the end), before putting `messages[next]` back. Random stays in lesson 4.

- Lesson 8 "Item rain" gets an **Explore more** about its equation `i - 5`: a wider spread, a
  diagonal line, a slope, and random drop heights (random numbers came in lesson 4).

## Capabilities

### New Capabilities

(none)

### Modified Capabilities

- `lessons`: adds "Tell me more", the Concepts page, the section bar, lesson 3's fixed-number
  steps and lesson 8's Explore more.

## Impact

- `site/lessons/lessons.js` (a longer explanation and example per idea; lesson 3's steps;
  lesson 8's Explore more),
  `site/js/app.js` (button, bar, Concepts page), `site/style.css`, new `site/concepts.html`,
  `site/index.html` (link).
- Tests: `tests/lessons.test.mjs`, `tests/browser/smoke.mjs`.
