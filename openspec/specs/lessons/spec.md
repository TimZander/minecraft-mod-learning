# lessons Specification

## Purpose
Teach programming through a short, ordered set of lessons, each ending with a working change
in Minecraft that the learner wrote himself as a KubeJS script.

## Requirements

### Requirement: Lessons come in a fixed order

The site SHALL list the lessons in a fixed order on its home page, numbered from 1, and each
lesson page SHALL link to the previous and next lesson where there is one.

#### Scenario: Home page list

- **WHEN** the learner opens the home page
- **THEN** he sees the setup guide first, then every lesson by number and title in order

#### Scenario: Moving between lessons

- **WHEN** the learner is on lesson 2
- **THEN** the page links to lesson 1 as previous and lesson 3 as next

### Requirement: The first lessons

The site SHALL have these ten lessons, in this order: 1 "Say hello" (an event and a message),
2 "Your own command" (a chat command), 3 "A list of messages" (a list and a variable),
4 "A surprise message" (a random pick), 5 "Your own recipe" (a crafting recipe), 6 "Make an
item" (an item with a texture), 7 "Magic wand" (doing something when an item is used), 8 "Item
rain" (a loop), 9 "Mob drops" (a mob drops something extra), 10 "Repaint Minecraft" (a new look
for a vanilla item or block).

#### Scenario: Lesson titles

- **WHEN** the learner opens the home page
- **THEN** the ten lessons appear with these titles in this order: "Say hello", "Your own
  command", "A list of messages", "A surprise message", "Your own recipe", "Make an item", "Magic wand", "Item rain", "Mob drops", "Repaint Minecraft"

### Requirement: Lesson 1 starts from the test mod

Lesson 1's starter code SHALL be exactly the setup guide's test mod, and its steps SHALL ask the
learner first to change the words in the message to his own and see them in the game. Its
challenge SHALL ask him to make the message include his Minecraft name.

#### Scenario: Opening lesson 1

- **WHEN** the learner opens lesson 1 for the first time
- **THEN** the code box holds the same code as the setup guide's test mod, and the first step
  says to change the words between the quote marks

### Requirement: Each lesson has the same parts

Each lesson SHALL have, in order: a goal of one sentence, the new programming ideas it teaches
(at most two), an explanation, the starter code in the editor, numbered steps to try it in the
game, one optional challenge that changes the code without step-by-step help, and, where it has one,
an "Explore more" part.

#### Scenario: Lesson structure

- **WHEN** the learner opens any lesson
- **THEN** he sees a goal, at most two named ideas, an explanation, the code, the in-game steps,
  a challenge and any "Explore more" part, in that order

### Requirement: Each challenge has one hint

Each lesson's challenge SHALL have a "Hint" button that shows one hint, hidden until pressed.
The site SHALL NOT show a full answer to a challenge.

#### Scenario: Asking for the hint

- **WHEN** the learner presses "Hint" under a lesson's challenge
- **THEN** one hint appears below the challenge, and no answer code is shown

### Requirement: Ideas are tied to Scratch

Each programming idea a lesson introduces SHALL be shown next to the Scratch block or idea it
resembles, by the Scratch block's name.

#### Scenario: Events and Scratch

- **WHEN** the learner reads lesson 1's idea "event"
- **THEN** the page compares it to Scratch's "when green flag clicked" hat block

### Requirement: Lesson code works in the game

Each lesson's starter code SHALL run without errors on the setup the setup guide installs, and
doing the lesson's in-game steps SHALL produce the result its goal names.

#### Scenario: Lesson 2 recipe

- **WHEN** the learner downloads the recipe lesson's starter code (lesson 5 now) into his profile, types `/reload` in a
  world and opens a crafting table
- **THEN** the recipe the lesson describes crafts the item the lesson names

### Requirement: Lesson code explains itself

Every line of starter code that uses something neither this lesson nor an earlier one has
explained SHALL have a comment, in plain words, saying what it does.

#### Scenario: Comments in starter code

- **WHEN** the learner reads lesson 1's starter code
- **THEN** each line has either an idea the lesson explains or a comment saying what it does

### Requirement: Finished lessons are remembered

The site SHALL let the learner mark a lesson as done, and undo that mark, and SHALL show done
lessons as done on the home page in the same browser, without an account.

#### Scenario: Marking done

- **WHEN** the learner marks lesson 1 as done and later opens the home page in the same browser
- **THEN** lesson 1 shows as done

#### Scenario: Undoing a done mark

- **WHEN** the learner marks lesson 1 as done, presses the button again, and opens the home page
- **THEN** lesson 1 does not show as done

#### Scenario: Storage unavailable

- **WHEN** the browser blocks local storage
- **THEN** the lessons still open and work for that visit, and the page says that done marks,
  edits, paintings and the name can't be kept in this browser

### Requirement: The learner's name is his own

The home page SHALL let the learner type his name, of up to 40 characters, SHALL greet him by
it, and SHALL keep it only in his browser. No name SHALL appear in the site's files.

#### Scenario: Typing a name

- **WHEN** the learner types the name "Alex" on the home page and opens it again later in the
  same browser
- **THEN** the home page greets "Alex"

#### Scenario: No name typed

- **WHEN** no name has been typed
- **THEN** the home page shows a greeting without a name and a box to type one

### Requirement: Lesson 2 makes a /hello command

Lesson 2, "Your own command", SHALL start from code that makes a `/hello` chat command sending a
message to the player who types it. Its steps SHALL say to type `/reload` and then `/hello`,
with no need to leave the world. It SHALL teach one idea, the command, and its challenge SHALL
ask for a second command.

#### Scenario: Opening lesson 2

- **WHEN** the learner opens lesson 2 for the first time
- **THEN** the code box makes a `/hello` command, the steps say to type `/reload` and then
  `/hello`, and never to leave the world, the lesson's one idea is the command, and its
  challenge asks for a second command

#### Scenario: Trying it in the game

- **WHEN** the learner sends lesson 2's starter code to his game, types `/reload` and then
  `/hello` without leaving the world
- **THEN** the chat shows the lesson's message

### Requirement: Lesson 3 says the next message each time

Lesson 3, "A list of messages", SHALL start from lesson 2's `/hello` command with a list of at
least three messages added, so each `/hello` says the next message in the list and, after the
last one, starts again from the first. Lesson 3 SHALL explain how many items a list has
(`.length`), which lesson 4 uses. Its steps SHALL say to type `/reload` and then `/hello`, and
never to leave the world.

#### Scenario: Four hellos

- **WHEN** the learner sends lesson 3's starter code, whose list has three messages, types
  `/reload`, and then types `/hello` four times
- **THEN** the chat shows the first, second and third messages, then the first again

#### Scenario: Reading lesson 3

- **WHEN** the learner reads lesson 3
- **THEN** it explains `.length`, and its steps say to type `/reload` and then `/hello`, and
  never to leave the world

### Requirement: Lesson 4 picks a message at random

Lesson 4, "A surprise message", SHALL start from lesson 3's list of messages, with each
`/hello` saying a message picked at random from the list instead of the next one. Its steps
SHALL say to type `/reload` and then `/hello`, and never to leave the world.

#### Scenario: Many hellos

- **WHEN** the learner sends lesson 4's starter code, types `/reload`, and types `/hello` 20
  times
- **THEN** each time the chat shows one of the list's messages, and at least two different
  messages appear

### Requirement: Starter code doesn't answer earlier challenges

A lesson's starter code SHALL NOT contain the answer to any earlier lesson's challenge, so
opening a later lesson doesn't give an earlier challenge away.

#### Scenario: The name stays a challenge

- **WHEN** the learner opens lessons 2, 3 or 4 before doing lesson 1's challenge (adding his
  Minecraft name to the welcome)
- **THEN** none of their starter code shows how to get the player's name

#### Scenario: Later lessons too

- **WHEN** the learner opens lesson 10 before doing lesson 5's challenge (a golden apple recipe)
- **THEN** lesson 10's starter code doesn't make that recipe

#### Scenario: The second command stays a challenge

- **WHEN** the learner opens lesson 3 or 4 before doing lesson 2's challenge
- **THEN** their starter code makes no command but `/hello`

### Requirement: Each idea is taught once

No lesson's idea SHALL have the same name as an idea an earlier lesson teaches. Where a lesson's
explanation mentions an idea an earlier lesson taught, it SHALL say which lesson taught it
rather than teach it as new.

#### Scenario: Random numbers

- **WHEN** the learner reaches lesson 9, "Mob drops", which uses `Math.random()`
- **THEN** its ideas don't include random numbers, and its explanation says random numbers
  came in lesson 4

#### Scenario: Variables in lesson 8

- **WHEN** the learner reads lesson 8, "Item rain"
- **THEN** its explanation says variables came in lesson 3, instead of introducing them

### Requirement: Explore more is extra credit

Lessons 1 to 4 SHALL each end with an "Explore more" part, after the challenge and marked as
extra credit. It SHALL name one thing the lesson used, give at least one more thing to try with
it, and link to where to read more. No lesson SHALL need anything only an Explore more part shows.

#### Scenario: What else does the player have?

- **WHEN** the learner reaches the end of lesson 1
- **THEN** an "Explore more" part says it is extra credit, lists other things `event.player`
  has besides the name, such as its health, and links to where to read more

### Requirement: Skipping ahead is his choice

When the learner opens a lesson while the lesson before it isn't marked done, the page SHALL
show a note above the lesson asking whether to finish that lesson first, with a link to it and
a way to go on anyway. Going on SHALL hide the note for that lesson in this browser. Nothing SHALL
stop him opening or using any lesson. When the browser blocks local storage there SHALL be no
note.

#### Scenario: Opening lesson 3 early

- **WHEN** the learner opens lesson 3 while lesson 2 isn't marked done
- **THEN** the page asks whether to finish lesson 2 first, links to it, and the whole of lesson
  3 still works

#### Scenario: Going on anyway

- **WHEN** the learner chooses to go on, and later opens lesson 3 again
- **THEN** the note is gone both times

#### Scenario: Storage blocked

- **WHEN** the browser blocks local storage and the learner opens lesson 3
- **THEN** there is no note

#### Scenario: In order

- **WHEN** the learner opens lesson 3 after marking lesson 2 done
- **THEN** there is no note

### Requirement: Saved work follows its lesson

The first time the home page or a lesson page opens in a browser holding code or done marks
saved before lessons 2–7 became lessons 5–10, the site SHALL move them to their lesson's new
number, once, so each lesson keeps his work. Until a move has finished, pages SHALL NOT use or
change saved lesson work.

#### Scenario: A recipe made before

- **WHEN** the learner edited the recipe lesson when it was lesson 2, and opens the site after
  the change
- **THEN** lesson 5, "Your own recipe", shows his recipe, and lesson 2 shows its own starter
  code

#### Scenario: A done mark made before

- **WHEN** the learner marked "Make an item" done when it was lesson 3
- **THEN** the home page shows lesson 6, "Make an item", as done, and lesson 3 as not done

#### Scenario: Storage full during the move

- **WHEN** the browser stops saving part-way through moving his work
- **THEN** nothing is lost, the page says the browser isn't letting the site save, and the
  move finishes on a later page once the browser saves again

### Requirement: Each idea has a Tell me more

Each idea on a lesson SHALL have a "Tell me more" button that shows, below the idea, a longer
explanation of it in short sentences with a small code example, hidden until pressed. Pressing
the button again SHALL hide it. No longer explanation or example SHALL contain the answer to
any lesson's challenge.

#### Scenario: Opening Tell me more

- **WHEN** the learner presses "Tell me more" under lesson 8's idea "Loop"
- **THEN** a longer explanation of loops with a code example appears below the idea

#### Scenario: Closing it again

- **WHEN** the learner presses "Tell me more" twice under the same idea
- **THEN** the longer explanation is hidden again

#### Scenario: Challenges stay challenges

- **WHEN** the learner reads every longer explanation and example, on the lessons or on the
  Concepts page
- **THEN** none of them shows how to do any lesson's challenge, such as getting the player's
  name (lesson 1's challenge)

#### Scenario: Counting up in lesson 3

- **WHEN** the learner opens "Tell me more" under lesson 3's idea "Variable"
- **THEN** it explains `next = next + 1` step by step: first work out the right side, then put
  the answer in the box on the left

### Requirement: A Concepts page lists every idea

The site SHALL have a Concepts page listing every idea of every lesson, in lesson order, each
with its name, the Scratch block it resembles, its longer explanation, its example and a link
to the lesson that teaches it, opening at that lesson's ideas. The home page and every lesson
page SHALL link to it.

#### Scenario: Looking an idea up

- **WHEN** the learner opens the Concepts page
- **THEN** he sees every lesson's ideas in lesson order, and the idea "Loop" links to lesson 8

#### Scenario: Following an idea's link

- **WHEN** the learner presses the Concepts page's link to lesson 8 under "Loop"
- **THEN** lesson 8 opens scrolled to its ideas

#### Scenario: Getting there

- **WHEN** the learner is on the home page or on any lesson
- **THEN** the page has a link to the Concepts page

### Requirement: Lessons have a section bar

Each lesson page SHALL have a bar that stays at the top of the window while he scrolls, with a
link to each part the lesson has, labelled "Goal", "Ideas", "How it works", "Code", "Try it",
"Challenge", and "Explore more" only where the lesson has one. Following a link SHALL scroll
that part's heading into view below the bar, and SHALL NOT change the page's address.

#### Scenario: Jumping to the challenge

- **WHEN** the learner presses the bar's Challenge link on lesson 1
- **THEN** the page scrolls to the challenge, its heading is visible below the bar, the bar
  is still at the top, and the address in the browser is the same as before

#### Scenario: After opening a share link

- **WHEN** the learner opens lesson 1 from a share link, loads the shared work, and then
  presses the bar's Code link
- **THEN** the page scrolls to the code and doesn't ask again about the shared work

#### Scenario: A lesson with no Explore more

- **WHEN** the learner opens lesson 5, which has no "Explore more" part
- **THEN** the bar has no Explore link

### Requirement: The section bar fits small windows

On a window 1024 pixels wide and on one 375 pixels wide, the section bar SHALL show all its
links and SHALL be no wider than the window. The rest of the page's layout on narrow windows is
not part of this rule.

#### Scenario: On a phone

- **WHEN** the learner opens lesson 1 in a window 375 pixels wide
- **THEN** every link of the section bar is on screen and the bar is no wider than the window

### Requirement: Lesson 3 tries a fixed position

After the step that types `/hello` four times, lesson 3's steps SHALL have him change
`messages[next]` to `messages[1]`, then `messages[0]`, then `messages[5]`, sending to the game,
typing `/reload` and `/hello` each time, and say what each shows. A last step SHALL have him put
`messages[next]` back. Nothing on lesson 3, its longer explanations included, SHALL use
`Math.random`.

#### Scenario: Reading the steps

- **WHEN** the learner reads lesson 3's steps
- **THEN** after typing `/hello` four times, they try `messages[1]` (always the second
  message), `messages[0]` (always the first) and `messages[5]` (past the end of the list: the
  chat says `null`), then put `messages[next]` back

#### Scenario: No random yet

- **WHEN** the learner reads lesson 3's text, its longer explanations and its starter code
- **THEN** none of them uses `Math.random`

### Requirement: Lesson 8 plays with the equation

Lesson 8, "Item rain", SHALL end with an "Explore more" part, marked as extra credit, about the
equation in `offset(i - 5, 6, 0)`. It SHALL give at least three changes to that equation to
try, each saying what he will see, and at least one SHALL use a random number, saying that
random numbers came in lesson 4. It SHALL link to where to read more.

#### Scenario: Reading lesson 8's Explore more

- **WHEN** the learner reaches the end of lesson 8
- **THEN** an "Explore more" part says it is extra credit, gives changes to the equation such
  as `i * 2 - 10` (a wider spread) and `offset(i, i, 0)` (a diagonal line going up), each with
  what he will see, and one change uses `Math.random()` and says random numbers came in lesson 4
