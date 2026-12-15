# Hello-command lessons: smaller steps after "Say hello"

## Why

The owner tried lesson 1 with the learner and wants the course to climb in small steps: more,
smaller lessons that build on each other, with excitement spread through and no big jumps that
lead to frustration. Today lesson 2 jumps from a chat message straight to crafting recipes.
Lesson 1 also has a slow loop: to see a changed message he types `/reload`, then leaves the
world and joins again.

## What Changes

- Three new lessons after "Say hello", each adding one idea to the same `/hello` command:
  - **2 "Your own command":** `/hello` sends his message whenever he types it. After `/reload`
    there's no need to leave the world.
  - **3 "A list of messages":** `/hello` says the next message from a list each time.
  - **4 "A surprise message":** `/hello` picks a message at random.
- The current lessons 2–7 become lessons 5–10, unchanged. His saved code, done marks, share
  links, review links and backups follow their lesson to its new number.
- Lessons 1–4 get an optional **"Explore more"** part after the challenge, which points to the
  reference for something the lesson used and suggests something more to try. No later lesson
  needs it. Lessons 5–10 can get one in a later change.
- Each idea is taught once: lessons 8, 9 and 10 (today's 5, 6 and 7) get new idea cards where
  lessons 3 and 4 now teach their old ones first, and their explanations say which lesson
  taught an idea. Their code, steps and challenges stay.
- A share link opened on the wrong lesson's page says which lesson it is for and links there.
- A lesson's starter code never shows the answer to an earlier lesson's challenge.
- Opening a lesson before the one before it is marked done shows a gentle nudge to finish that
  one first, with a way to go on anyway. Nothing is locked.
- The setup guide says to do the first "Send to game" (picking the profile folder) with a
  grown-up; later sends need no help. The owner found it went smoothly with him there.
- The home page links to the public GitHub repository, and the repository gets a README.
- Moving saved work to new numbers, and going on past the note, don't ask the browser to keep
  the site's data (only real work does).

## Out of scope

- Rewriting lessons 5–10 (today's 2–7) beyond their numbers and the idea cards and
  explanations of lessons 8–10.
- Explore more for lessons 5–10.
- Locking lessons (the owner chose a nudge).

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `lessons`: ten lessons instead of seven, the new lessons 2–4, "Explore more", the rule that
  starter code doesn't give away earlier challenges, the nudge, and saved work following its
  lesson.
- `script-editor`: lessons 2–4 build one command, so they share one script file.
- `share-links`: links made before the renumbering open on their lesson's new number.
- `work-backup`: backups made before the renumbering load into the right lessons.
- `setup-guide`: the first "Send to game" is done with a grown-up.
- `static-site`: the home page links to the source code.

## Impact

- `site/lessons/lessons.js`, new `site/lessons/8.html`–`10.html`, `site/index.html`,
  `site/setup.html`, `site/js/app.js`, `site/js/send.js`, `site/js/share.js`, `site/js/backup.js`, `site/js/storage.js`.
- New `README.md`.
- Tests: lesson data, share, backup, and the browser bench.
- A learner who already sent today's lessons 2–7 to his game keeps those old script files
  (`lesson2_recipe.js` …) next to the renumbered ones (`lesson5_recipe.js` …). See `design.md`.
