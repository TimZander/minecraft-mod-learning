# Design: Hello-command lessons

## Context

Lessons are data in `site/lessons/lessons.js`, one page per lesson (`site/lessons/<n>.html`).
Saved work uses `mml:code:<n>` and `mml:done:<n>`; share links (`#s=`), review links (`#r=`)
and backup files carry lesson numbers, all at version 1. The owner's decisions are in ADR 0021.

Facts below were checked in the KubeJS source, branch 2101, commit ba1f722 (2101.7.2, Rhino
2101.2.7), the same commit `lessons.js` already cites, and in NeoForge's 1.21.1 patches.

## Goals / Non-Goals

**Goals:** three small lessons that each add one idea to the same `/hello` command, with a
result in the game straight away; nothing he has saved, shared or backed up is lost to the
renumbering.

**Non-Goals:** new content for lessons 5–10 beyond their numbers, the two idea cards below and
"Explore more"; locks.

## Decisions

- **`ServerEvents.basicPublicCommand('hello', event => { ... })` for the command.** It looks
  like lesson 1's event, and `event.player.tell(...)` works the same. KubeJS registers a
  `/name` command for every such handler in the server scripts, usable by anyone, with an
  optional text after it in `event.input` (command/KubeJSCommands.java 240–246,
  plugin/builtin/event/ServerEvents.java 38, server/BasicCommandKubeEvent.java). An error in
  the handler (for example from the server console, where `event.player` is null) is shown as a
  failed command, not a crash (KubeJSCommands.java 287–301). Rejected:
  `ServerEvents.commandRegistry` with Brigadier's builder, which needs chained calls, a return
  value and an argument object: three new things in a lesson meant to add one.
- **`/reload` is enough.** KubeJS runs the server scripts again at the start of every reload
  (core/mixin/ReloadableServerResourcesMixin.java 48–54), the commands are then rebuilt and
  `RegisterCommandsEvent` fires (NeoForge Commands.java.patch), and NeoForge sends the new
  command list to every player afterwards (MinecraftServer.java.patch 230: "Fix newly
  added/modified commands not being sent to the client when commands reload"). The vanilla call
  from `sendPlayerPermissionLevel` to `sendCommands` couldn't be read here, so this is about
  90% sure. The owner's check in the game settles it (task 6.2).
- **The three lessons, drafted.** Each new idea is shown next to its Scratch block.
  - **2 "Your own command".** Idea: *Command* (Scratch "when [space] key pressed": something
    you do that starts the code). Starter:
    `ServerEvents.basicPublicCommand('hello', event => { event.player.tell('Hello from my own
    command!') })`, with comments. Steps: change the words; Send to game; type `/reload`; type
    `/hello`. Challenge: "Make a second command, `/bye`, that says goodbye." Hint: copy the
    whole `ServerEvents.basicPublicCommand` part and change its name and words.
  - **3 "A list of messages".** Ideas: *List* (Scratch "item (1) of [list]"; lists start at 0)
    and *Variable* (Scratch "change [my variable] by (1)"). Starter: a top-level
    `let messages = ['…', '…', '…']` and `let next = 0`; `/hello` tells `messages[next]`,
    adds 1 to `next`, and an `if` with a comment ("like Scratch's if-then block") sets it back
    to 0 after the last message. Challenge: "Make `/hello` also say how many times you have
    typed it." Hint: make a second variable that only counts up, and join it to your words with
    `+`, like your name in lesson 1.
  - **4 "A surprise message".** Ideas: *Random number* (Scratch "pick random (1) to (10)") and
    *Rounding down* (Scratch "(floor) of ()"). Starter: the same list, and `/hello` tells
    `messages[Math.floor(Math.random() * messages.length)]` through a `pick` variable, with
    comments. Challenge: "Make a dice: a command `/roll` that says a number from 1 to 6."
    Hint: `Math.random() * 6` is from 0 up to (not including) 6; round it down, then add 1.
- **A top-level variable keeps counting until the next `/reload`.** All server scripts run in
  one shared scope and are run again from the start on every reload (script/ScriptFile.java
  75, script/ScriptManager.java 46–69). So `next` starts at 0 after each `/reload`, which
  lesson 3's explanation says. Two files with the same top-level name would collide; no other
  lesson's starter has a top-level variable.
- **Lessons 2–4 share `kubejs/server_scripts/lesson2_hello.js`.** If each lesson had its own
  file, two would register `/hello` and the last one loaded would win. With one file, sending
  lesson 3 replaces lesson 2's command, as the learner expects.
- **Lessons 9 and 10 get new idea cards.** "Mob drops" (now 9) taught *Random numbers*, and
  "Repaint Minecraft" (now 10) taught *List* and *Length, and counting from 0*. Lessons 3 and 4
  teach those first now. Lesson 9's ideas become *If* (kept) and *Comparing numbers* (Scratch
  "( ) < ( )"). Lesson 10's become *Going through a list* (a loop over a list's length; Scratch
  "repeat (length of [list])"). Their code, steps and challenges don't change.
- **Starter code is checked against earlier challenges.** Each lesson's data names the text its
  challenge's answer would add (lesson 1: `username`; lesson 2: a second
  `basicPublicCommand`; lesson 3: a counting variable joined into the message; lesson 4:
  `roll`), and a unit test checks that no later lesson's starter holds it. The conformance
  review reads the starters too, since such markers can miss an answer written another way.
- **"Explore more", lessons 1–4.** Shown last, headed "Explore more (extra credit)". Lesson 1
  lists other things on `event.player`, each checked in the source: `health`, `x`, `y`, `z`,
  `foodLevel`, `xpLevel`, `creative` (core/PlayerKJS.java, LivingEntityKJS.java, vanilla
  getters, which Rhino reads as properties), with a line to try:
  `event.player.tell('Your health is ' + event.player.health)`. Lesson 2: `event.input`,
  the words typed after `/hello`. Lesson 3: other things a list has (`messages.length`,
  `messages.push('…')`). Lesson 4: `Math.round` and `Math.max`. Each links to where to read
  more (open question 1).
- **The nudge.** A note at the top of lesson `n` when `mml:done:<n-1>` isn't `'1'` and
  `mml:skip:<n>` isn't set: "Lesson N−1 comes first. Each lesson builds on the one before. Go to
  lesson N−1, or go on anyway." Going on sets `mml:skip:<n>` and hides the note. Skip marks
  aren't work, so backups leave them out.
- **Renumbering saved work: a marker, moved once.** On every page, before anything reads
  storage, `app.js` checks `mml:numbering`. Missing means saved work may use the old numbers:
  `mml:code:<n>` and `mml:done:<n>` for n = 7 down to 2 move to n + 3 (top down, so nothing is
  overwritten), and then `mml:numbering` is set to `'2'`. A new browser has nothing to move and
  just gets the marker. Paintings are keyed by texture and don't move.
- **Links and backups get version 2.** New share links, review links and backups are written
  with `v: 2`. Version 1 is read with lessons 2–7 moved to 5–10. A version-1 lesson share link
  opened on its old page number (now another lesson) shows a note linking to its lesson's new
  page with the same data, which that page reads correctly. Rejected: refusing old links and
  backups, which would lose work the owner's son made before the change.
- **OpenSpec keeps scenario titles.** OpenSpec 1.14.1 refuses a MODIFIED block that renames a
  scenario, so "Lesson 2 recipe", "Lesson 3 download" and "Lesson 7 send" keep their titles,
  and their text names the lessons' new numbers.

## Risks / Trade-offs

- [Old script files stay in his game] A learner who sent today's lessons 2–7 keeps
  `lesson2_recipe.js` … next to the renumbered `lesson5_recipe.js` …, so a recipe or drop would
  be added twice: harmless but confusing. → The owner says the learner has done
  lesson 1 only; the setup guide's folder explanation covers deleting old files if needed.
- [A stale `/hello` after sending lesson 2 without `/reload`] → Every lesson 2–4 step says to
  type `/reload` first, and the page's next step says it after each send.
- [The `/reload` fact is 90% sure] → The owner checks it once in the game (task 6.2).

## Migration Plan

The renumbering of saved work runs once per browser, on the first page opened after the
deploy. Rolling back would need a reverse move; none is planned.

## Open Questions

1. **Where does "read more" link to?** The only KubeJS reference address the source confirms is
   the wiki's home, https://kubejs.com; ProbeJS (a mod that lists everything in VS Code) works
   on 1.21.1 but needs VS Code set up. Assumption: link to https://kubejs.com, and name ProbeJS
   as a next step for when he wants a code editor.
