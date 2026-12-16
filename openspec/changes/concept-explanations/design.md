## Context

Lessons are drawn by `site/js/app.js` from the data in `site/lessons/lessons.js`. Each idea is
`{ name, text, scratch }`. The site is static, with no build step and no third-party requests.

## Goals / Non-Goals

**Goals:** a longer explanation per idea where he is, the same explanations gathered on one
page, quick movement inside a lesson, and a hands-on look at list positions in lesson 3.

**Non-Goals:** new ideas, new lessons, a search box, a glossary of words that aren't lesson
ideas, lesson 8's equation play (see Open Questions).

## Decisions

- **One source for both places.** Each idea gets a `more` field (paragraphs) and an `example`
  field (a few lines of code). The idea card's "Tell me more" and the Concepts page both draw
  from it, so they can't disagree.
- **Tell me more is a toggle** under the card's short text, like the challenge's Hint, built
  with a `<button aria-expanded>`, so a keyboard and a screen reader can use it.
- **The Concepts page is `site/concepts.html`**, drawn by `app.js` from `LESSONS`, so a new idea
  appears there with no extra edit. Each entry links to `lessons/<n>.html#ideas`.
- **The section bar** is a `<nav>` with `position: sticky; top: 0`, one link per section that
  exists. Each section gets an `id`, and `scroll-margin-top` keeps a heading from hiding under
  the bar. On a narrow window the links wrap onto a second line rather than scroll sideways;
  short labels ("Goal", "Ideas", "How", "Code", "Try it", "Challenge", "Explore") keep it slim.
- **Lesson 3's fixed-number steps** come after the four-`/hello` step and edit the one line
  `event.player.tell(messages[next])`. The last of them says to put `messages[next]` back, so
  the lesson ends with the code its goal describes.

## Risks / Trade-offs

- `messages[5]`: KubeJS turns the missing value into the chat text `null`
  (`TextWrapper.wrap`, `case null -> Component.literal("null")`, KubeJS commit ba1f722). That
  rests on Rhino handing `undefined` over as `null`, which wasn't tried in a game → the owner's
  in-game check covers it (tasks 6.2); if it fails, the step's wording is spec-fixed.
- 20 longer explanations are a lot of new words for a young reader → each stays under about 80
  words, short sentences, one example.

## Open Questions

1. **Lesson 8: play with the equation?** (owner, 2026-12-16: "it could be interesting to
   include ... playing around with equations"). Proposal: an "Explore more" part on lesson 8
   (extra credit, like lessons 1–4) named "the equation `i - 5`", with three things to try,
   each saying what he'll see:
   - `offset(i * 2 - 10, 6, 0)`: the same 10 diamonds, spread twice as wide.
   - `offset(i, i, 0)`: a diagonal staircase of diamonds going up.
   - `offset(i - 5, 6 + i, 0)`: a sloped line; the high end lands last.
   - `offset(i - 5, 6 + Math.floor(Math.random() * 5), 0)`: each diamond starts at a random
     height, 6 to 10 blocks up, so they land one after another like real rain. Random numbers
     came in lesson 4 (the "Each idea is taught once" rule: the text says so, it doesn't teach
     them again). Owner, 2026-12-16: the equation lesson must use random numbers somewhere, and
     only after they have been introduced; lesson 4 comes before lesson 8, so it holds.
   **Assumption this change proceeds on:** not built here. Once the owner picks (this version,
   a changed one, or a numbered step instead of Explore more), it is its own small change.
2. **Where the Concepts link goes on the home page.** Assumption: a line under the lesson
   list, "All the ideas in one place: Concepts", and a "Concepts" link in each lesson's top
   line next to "← All lessons".
