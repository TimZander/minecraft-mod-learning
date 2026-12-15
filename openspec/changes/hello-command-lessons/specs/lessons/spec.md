# lessons delta

## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Each lesson has the same parts

Each lesson SHALL have, in order: a goal of one sentence, the new programming ideas it teaches
(at most two), an explanation, the starter code in the editor, numbered steps to try it in the
game, one optional challenge that changes the code without step-by-step help, and, where it has one,
an "Explore more" part.

#### Scenario: Lesson structure

- **WHEN** the learner opens any lesson
- **THEN** he sees a goal, at most two named ideas, an explanation, the code, the in-game steps,
  a challenge and any "Explore more" part, in that order

### Requirement: Lesson code works in the game

Each lesson's starter code SHALL run without errors on the setup the setup guide installs, and
doing the lesson's in-game steps SHALL produce the result its goal names.

#### Scenario: Lesson 2 recipe

- **WHEN** the learner downloads the recipe lesson's starter code (lesson 5 now) into his profile, types `/reload` in a
  world and opens a crafting table
- **THEN** the recipe the lesson describes crafts the item the lesson names
