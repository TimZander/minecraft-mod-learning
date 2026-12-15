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

The first version SHALL have these seven lessons, in this order: 1 "Say hello" (an event and a
message), 2 "Your own recipe" (a crafting recipe), 3 "Make an item" (an item with a texture),
4 "Magic wand" (doing something when an item is used), 5 "Item rain" (a loop), 6 "Mob drops"
(a mob drops something extra), 7 "Repaint Minecraft" (a new look for a vanilla item or block).

#### Scenario: Lesson titles

- **WHEN** the learner opens the home page
- **THEN** the seven lessons appear with these titles in this order: "Say hello", "Your own
  recipe", "Make an item", "Magic wand", "Item rain", "Mob drops", "Repaint Minecraft"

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
game, and one optional challenge that changes the code without step-by-step help.

#### Scenario: Lesson structure

- **WHEN** the learner opens any lesson
- **THEN** he sees a goal, at most two named ideas, an explanation, the code, the in-game steps
  and a challenge, in that order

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

- **WHEN** the learner downloads lesson 2's starter code into his profile, types `/reload` in a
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
