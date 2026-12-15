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
  90% sure. The owner's check in the game settles it (task 6.2). If it fails, lessons 2–4's
  steps and the next-step text go back to "leave the world and join again", through a spec fix.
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
    to 0 after the last message. The explanation teaches `messages.length` (how many items),
    which lesson 4 needs. Challenge: "Make `/hello` also say how many times you have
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
- **Lessons 8, 9 and 10 get new idea cards** ("Each idea is taught once"). Lesson 3 now teaches
  *List* (with counting from 0 and `.length`) and *Variable*; lesson 4 *Random number*.
  - Lesson 8 "Item rain" keeps *Loop*; *Counting variable* becomes *The loop's counter* (the
    `i` a `for` loop counts with; Scratch "change [i] by (1)", as today; the text says
    variables came in lesson 3).
  - Lesson 9 "Mob drops" keeps *If*: lesson 3's starter has one working `if`, explained only by
    its comment, and lesson 9's explanation says he met one there;
    *Random numbers* becomes *Comparing numbers* (Scratch "( ) < ( )"), and the explanation
    says `Math.random()` came in lesson 4.
  - Lesson 10 "Repaint Minecraft" has one idea, *Going through a list* (a loop over a list's
    length; Scratch "repeat (length of [list])"); the explanation says lists came in lesson 3.

  Their code, steps and challenges don't change. A unit test checks no idea name repeats, and
  that lessons 8, 9 and 10's explanations name lessons 3, 4 and 3; the conformance review
  reads the explanations for any other idea taught again. It also checks that no lesson needs
  something only an Explore more part shows, which no test can.
- **Starter code is checked against earlier challenges.** Each lesson's data has a pattern its
  challenge's answer would have to match, and a unit test checks that no later lesson's
  starter matches it: 1 `username`; 2 `basicPublicCommand\('(?!hello')` (a second
  command); 3 `tell\([^)]*\+` (text joined into the message); 4 `'roll'`; 5 `golden_apple`;
  6 `sapphire`; 7 `minecraft:speed`; 8 `< *30`; 9 `creeper|cake`; 10 has no later lesson. The
  conformance review reads the starters too, since a pattern can miss an answer written
  another way.
- **Lessons 2–4 are run, not only read.** A unit test runs each starter with a stand-in for
  `ServerEvents.basicPublicCommand` and a player whose `tell` records the message: lesson 2
  says its message, lesson 3 says the three messages then the first again, lesson 4 says only
  messages from its list and at least two different ones in 20 runs. This checks the
  JavaScript, not Rhino; Rhino supports every feature they use (Parser.java, NativeMath.java,
  NativeArray.java), and lesson 2 is checked in the game (task 6.2).
- **"Explore more", lessons 1–4.** Shown last, headed "Explore more (extra credit)". Lesson 1
  lists other things on `event.player`, each checked in the source: `health`, `x`, `y`, `z`,
  `foodLevel`, `xpLevel`, `creative` (core/PlayerKJS.java, LivingEntityKJS.java, vanilla
  getters, which Rhino reads as properties), with a line to try:
  `event.player.tell('Your health is ' + event.player.health)`. Lesson 2: `event.input`,
  the words typed after `/hello` (try `/hello pizza`). Lesson 3: other things a list can do
  (`messages.push('…')` adds one at the end, `messages.indexOf('…')` finds one). Lesson 4: `Math.round` and `Math.max`. Each links to where to read
  more (open question 1).
- **Command names for the next step** come from the code: every
  `ServerEvents.basicPublicCommand('name'` or `("name"`, in order, each once.
- **The nudge.** No note when storage is blocked (nothing is marked done and going on couldn't be
  remembered). Otherwise a note at the top of lesson `n` when `mml:done:<n-1>` isn't `'1'` and
  `mml:skip:<n>` isn't set: "Lesson N−1 comes first. Each lesson builds on the one before. Go to
  lesson N−1, or go on anyway." Going on sets `mml:skip:<n>` and hides the note. Skip marks
  aren't work, so backups leave them out, and writing one doesn't ask the browser to keep the
  site's data (`storage.js` skips `mml:skip:` and `mml:numbering` keys, and the move writes
  without asking).
- **Renumbering saved work: a marker, moved once.** On the home page and every lesson page,
  before anything reads storage, `app.js` checks `mml:numbering`. The review page doesn't: it
  never touches storage ("Reviewing changes nothing saved"). Missing means saved work may use the old numbers:
  first the values of `mml:code:<n>` and `mml:done:<n>` for n = 2–7 are saved as one JSON
  record, `mml:numbering-move`; then keys 2–10 are rewritten from that record (old n to
  n + 3, the old 2–4 removed); then `mml:numbering` is set to `'2'` and the record removed. If
  a page finds the record, a move was cut short, and it rewrites from the record again, so
  running it twice gives the same result. If the record can't be written (storage full),
  nothing is changed and the next page tries again. Two tabs moving at the same moment: a tab
  that finds the record rewrites from it, and two tabs that both start before either writes the
  record compute the same result from the same old keys. While the record exists (the move
  didn't finish), pages retry it first; if it still can't finish, they treat storage as
  blocked for lesson work (the usual "isn't letting the site save" note), so nothing reads
  half-moved keys and no edit is made that a later retry would overwrite; the only bad order (a tab reading the
  keys after another has rewritten them but before the record is visible to it) needs two page
  loads within the same few milliseconds, and is accepted. A new browser has nothing to move and just gets the
  marker. Paintings are keyed by texture and don't move. A page of the old site left open in a
  tab during the deploy would still save the recipe as `mml:code:2` (now lesson 2); accepted,
  since the learner has done lesson 1 only.
- **Links and backups get version 2.** New share links, review links and backups are written
  with `v: 2`. Version 1 is read with lessons 2–7 moved to 5–10; a version-1 lesson over 7 is
  refused, since the old site had seven. A version-1 lesson share link
  opened on its old page number is for another lesson, so it fails safely as before (editor
  unchanged, data removed from the address bar, no trust note), and the note also links to its
  lesson's new page with the same data, which that page reads correctly. Rejected: refusing old links and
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
2. **Is `/reload` enough for a new command?** Assumption: yes (see Decisions, about 90% sure);
   the owner's check in the game (task 6.2) answers it, and a no goes back through a spec fix.
