# script-editor Specification

## Purpose
Let the learner edit a lesson's KubeJS code in the page and download it as files laid out
exactly as the Minecraft profile folder expects them.

## Requirements

### Requirement: Code can be edited in the page

Each lesson SHALL show its code in an editable box with a fixed-width font and line numbers,
where the Tab key indents instead of leaving the box. Pressing Escape first SHALL let the next
Tab leave the box, for keyboard users.

#### Scenario: Editing

- **WHEN** the learner clicks in the code box, types, and presses Tab
- **THEN** his text appears in the box and Tab inserts an indent

#### Scenario: Leaving with the keyboard

- **WHEN** the learner presses Escape and then Tab in the code box
- **THEN** the focus moves to the next control and no indent is added

### Requirement: Code is coloured as it is typed

The code box SHALL colour JavaScript as the learner types: comments, strings, numbers and
keywords each in their own colour, updated with every keystroke.

#### Scenario: Colours

- **WHEN** the learner types `let count = 5 // how many` in the code box
- **THEN** `let`, `5` and `// how many` each appear in a different colour from each other and
  from `count`

### Requirement: Edits are kept per lesson

The site SHALL keep the learner's edited code for each lesson in the same browser, so it is
still there when he comes back to the lesson.

#### Scenario: Coming back

- **WHEN** the learner edits lesson 3's code, leaves the page, and opens lesson 3 again
- **THEN** the box shows his edited code

### Requirement: Starter code can be restored

Each lesson SHALL have a "Start over" button that, after the learner confirms, puts the
lesson's starter code back in the box and forgets his edits for that lesson.

#### Scenario: Start over

- **WHEN** the learner has edited lesson 2's code, presses "Start over" and confirms
- **THEN** the box shows lesson 2's starter code

### Requirement: Syntax mistakes are shown before download

The site SHALL check the code for JavaScript syntax errors without running it, and SHALL show
any error in plain words next to the box, with the line it is on whenever the site can find it.
A bracket that is never closed or a string that never ends SHALL always be given a line.

#### Scenario: Missing bracket

- **WHEN** the learner deletes the closing `}` that matches a `{` on line 3
- **THEN** the page says a bracket on line 3 is never closed, and the code is not run

#### Scenario: Unfinished string

- **WHEN** line 5 has a string that opens with `'` and never closes
- **THEN** the page says the text on line 5 is missing its closing quote

#### Scenario: Valid code

- **WHEN** the code has no syntax errors
- **THEN** the page shows that the code looks ready

### Requirement: Code KubeJS can't run is flagged

The syntax check SHALL warn, with the line number, about JavaScript a browser accepts but the
lessons avoid because KubeJS may not run it: backtick strings, `class`, `async`, `await` and
`?.`, outside strings and comments.

#### Scenario: Backtick string

- **WHEN** the learner writes a message in backticks on line 4
- **THEN** the page warns that line 4 uses something KubeJS may not run, instead of saying the
  code looks ready

### Requirement: Download gives files in the right folders

Each lesson SHALL have a "Download" button that saves one zip file holding the lesson's files
under a top-level `kubejs` folder, at the paths KubeJS reads them from, so unzipping it into
the profile folder puts every file in place. Lessons 2, 3 and 4 build one `/hello` command, so
they SHALL share one script file, which each of them replaces.

#### Scenario: Each lesson keeps its own file

- **WHEN** the learner unzips lesson 1's download and then lesson 7's
- **THEN** lesson 1's and lesson 7's scripts are each in their own file, whose name starts with
  that lesson's number, and lesson 1's script is still there

#### Scenario: The /hello lessons share a file

- **WHEN** the learner unzips lesson 2's download and then lesson 3's
- **THEN** there is one `/hello` script, holding lesson 3's code

#### Scenario: Lesson 3 download

- **WHEN** the learner presses "Download" on the item lesson (lesson 6 now)
- **THEN** he gets a zip holding the item's startup script under `kubejs/startup_scripts/` and
  its texture under `kubejs/assets/kubejs/textures/item/`

#### Scenario: Downloading with a syntax mistake

- **WHEN** the learner presses "Download" while the code has a syntax error
- **THEN** the page warns him about the mistake and still lets him download if he chooses

### Requirement: Send to game writes the files into the profile folder

In a browser that lets a page write to a folder the user picks (Chrome and Edge), each lesson
SHALL also have a "Send to game" button that writes the same files Download would put in the zip
straight into the profile folder, at the same paths, replacing files already there. The first
time, it SHALL say which folder to pick and ask for it; later sends SHALL reuse that folder
(the browser may ask again for permission). In other browsers the button SHALL NOT appear and
Download works as before.

#### Scenario: First send

- **WHEN** the learner presses "Send to game" on lesson 1 for the first time and picks his
  profile folder
- **THEN** lesson 1's script is written to `kubejs/server_scripts/lesson1_hello.js` in that
  folder, and the page names the file it wrote and says to type `/reload`

#### Scenario: Folder remembered

- **WHEN** the learner has sent lesson 1 and then presses "Send to game" on lesson 6
- **THEN** no folder picker opens, the script and texture are written, and the page says to
  restart Minecraft

#### Scenario: Browser without folder access

- **WHEN** the lesson page is opened in a browser that can't write to a picked folder
- **THEN** there is no "Send to game" button and "Download" is there

### Requirement: Send to game warns about syntax mistakes

Like Download, "Send to game" SHALL warn about a syntax mistake before writing, and still send
if he chooses.

#### Scenario: Sending with a syntax mistake

- **WHEN** the learner presses "Send to game" while the code has a syntax error
- **THEN** the page warns him about the mistake, writes nothing if he cancels, and sends if he
  chooses to

### Requirement: Send to game refuses a folder that isn't a profile

"Send to game" SHALL write nothing to a folder that has no `mods` folder inside (every
CurseForge profile folder has one), and SHALL say it isn't a Minecraft profile folder and to
pick the folder CurseForge's Open Folder opens. This refuses the `kubejs` folder itself and a
folder that "Extract All" made from a lesson's zip.

#### Scenario: Wrong folder

- **WHEN** the learner picks his Downloads folder
- **THEN** nothing is written in it and the page says it isn't a Minecraft profile folder

#### Scenario: Folder made by Extract All

- **WHEN** the learner picks `lesson1-say-hello`, a folder holding only a `kubejs` folder
- **THEN** nothing is written in it and the page says to pick the folder CurseForge opens

### Requirement: A remembered folder that fails is forgotten

When the remembered folder can't be used (it is gone, can't be read or written, or has no
`mods` folder any more), "Send to game" SHALL say so, forget it, and ask for the folder again
on the next press. A send SHALL never end without a message. After every send result, the page
SHALL offer "Use a different folder", which asks for the folder again.

#### Scenario: Profile deleted

- **WHEN** the learner deleted and remade his CurseForge profile, then presses "Send to game"
- **THEN** the page says the saved folder can't be used, and the next press asks for the folder

### Requirement: The next step names how to load the files

After a send, the page SHALL say how to load what was written: restart Minecraft when a startup
script was written, press F3+T and then type `/reload` when a texture but no startup script was
written, and otherwise type `/reload`. When a written script reacts to a player joining
(`PlayerEvents.loggedIn`) and no restart is needed, it SHALL also say to leave the world and
join it again, because the script only runs on joining.

#### Scenario: Lesson 7 send

- **WHEN** the learner sends the repaint lesson (lesson 10 now) with a painting
- **THEN** the page says to press F3+T, type `/reload`, then leave the world and join it again

#### Scenario: Test mod send

- **WHEN** the learner sends the setup guide's test mod
- **THEN** the page says to type `/reload`, then leave the world and join it again

### Requirement: Downloaded code is the code in the box

The script file in the zip, or the file "Send to game" writes, SHALL hold exactly the text in
the code box when the button was pressed.

#### Scenario: Edited download

- **WHEN** the learner changes a message in lesson 1's code and downloads it
- **THEN** the script in the zip holds his changed message

### Requirement: Download works without a server

The zip SHALL be built in the browser, with no request to any server.

#### Scenario: Offline

- **WHEN** the page is already loaded and the network goes away
- **THEN** "Download" still produces the zip

### Requirement: The next step names the command to type

After a send that wrote a script making chat commands, the page SHALL say to type `/reload`, or
to restart when a startup script was written, and then each command the code makes, by the name
in the code. It SHALL say to leave and rejoin the world only when a script reacts to joining.

#### Scenario: Lesson 2 send

- **WHEN** the learner sends lesson 2
- **THEN** the page says to type `/reload` and then `/hello`, and doesn't say to leave the world

#### Scenario: After the challenge

- **WHEN** the learner adds a `/bye` command to lesson 2 and sends it
- **THEN** the page says to type `/reload` and then `/hello` and `/bye`

### Requirement: Matching brackets and quote marks are shown

While the code box has the focus and no text is selected, the box SHALL mark the bracket or
quote mark next to the cursor and its partner, and nothing else: the character just before the
cursor if it is one, else the one just after. Brackets are `( ) { } [ ]` in code; quote marks
are a string's opening quote and, if it has one, its closing quote. Otherwise, nothing SHALL
be marked. The depth colours below are not marks.

#### Scenario: A block

- **WHEN** the code is `run(() => {` on line 1, `go()` on line 2 and `})` on line 3, and the
  learner clicks just after the `{` on line 1
- **THEN** that `{` and the `}` on line 3 are marked, and no other character is

#### Scenario: Nested brackets

- **WHEN** the cursor is just after the `(` of `event.player.tell('Hi')`
- **THEN** that `(` and the `)` after `'Hi'` are marked, not the brackets around them

#### Scenario: A message

- **WHEN** the cursor is just after the opening `'` of `'Hello!'`
- **THEN** both `'` of `'Hello!'` are marked

#### Scenario: Before wins

- **WHEN** the cursor is between the closing `'` and the `)` of `tell('Hi')`
- **THEN** both `'` are marked, and the brackets are not

#### Scenario: Away from brackets

- **WHEN** the cursor is in the middle of a word
- **THEN** nothing is marked

#### Scenario: In a string or a comment

- **WHEN** the cursor is just before the `(` in `'Hi :('`, or just before a `{` in a comment
- **THEN** nothing is marked

#### Scenario: Selecting or leaving

- **WHEN** a pair is marked and the learner selects some text, or clicks outside the code box
- **THEN** nothing is marked

### Requirement: Brackets pair up the way the syntax check reads them

Brackets SHALL pair up in order: a closing bracket that doesn't fit the open bracket before
it, or an opening bracket never closed, has no partner. When the code doesn't compile and the
syntax check's message blames one bracket, that bracket SHALL have no partner and the others
SHALL pair up as if it weren't there, so the marks and the message agree.

#### Scenario: A missing closing bracket inside a block

- **WHEN** the code is `run(() => {` on line 1, `  if (ok) {` on line 2, `  go()` on line 3
  and `})` on line 4, so the check says the `{` on line 2 is never closed, and the cursor is
  just after the `{` on line 1
- **THEN** that `{` and the `}` on line 4 are marked as a pair

#### Scenario: The wrong kind

- **WHEN** the code is `( ] )` and the cursor is just after the `(`
- **THEN** the `(` and the last `)` are marked as a pair, and the `]` has no partner

#### Scenario: Untidy but correct

- **WHEN** the code compiles but its indenting is untidy, like `a(function() {` on line 1,
  `  b({` on line 2, `})` on line 3 and `  })` on line 4
- **THEN** every bracket has a partner: the `{` on line 2 pairs with the `}` on line 3

### Requirement: A bracket or quote mark with no partner is shown as a mistake

When the bracket next to the cursor has no partner, or the quote mark next to it opens a string
that is never closed, the box SHALL mark that one character in orange, at least 4.5:1 against
the code box's background and unlike a matching pair, also right after he types it.

#### Scenario: A missing closing bracket

- **WHEN** the code is `run(() => {` on line 1 and `go()` on line 2, and the cursor is just
  after the `{`
- **THEN** that `{` is marked as having no partner

#### Scenario: An extra closing bracket

- **WHEN** the code is `go() }` and the cursor is just after the `}`
- **THEN** the `}` is marked as having no partner

#### Scenario: Just typed

- **WHEN** the learner types `go(` and nothing after it
- **THEN** the `(` is marked as having no partner until he types the `)`, and then both are
  marked as a pair

#### Scenario: A string left open

- **WHEN** the code holds `tell('Hello)` and the cursor is just after the `'`
- **THEN** that `'` is marked as having no partner

### Requirement: Brackets are coloured by how deeply they are nested

The code box SHALL colour every bracket in code that has a partner by how deeply it is nested,
the same colour for both brackets of a pair, cycling through at least three colours, so pairs
can be told apart at a glance. A bracket with no partner SHALL have none of these colours.

#### Scenario: Nested pairs

- **WHEN** the code is `run(() => { go([1]) })`
- **THEN** the outer `( )`, the arrow's `( )`, the `{ }`, the `( )` of `go` and the `[ ]` each
  have one colour for both their brackets, and each pair's colour differs from the pair just
  outside it

#### Scenario: A bracket with no partner

- **WHEN** the code is `go() }`
- **THEN** the `( )` have a depth colour and the `}` has none

### Requirement: The code box runs on CodeMirror 5, copied into the site

The code box SHALL be built on CodeMirror 5, copied into `site/` with its licence and served
from the site itself, so the site still makes no third-party requests and needs no build step.
If CodeMirror can't load, the box SHALL fall back to the earlier code box, with colours, line
numbers, Tab and Escape, but without marks or depth colours.

#### Scenario: Loading a lesson

- **WHEN** someone opens a lesson page with the browser's network log open
- **THEN** CodeMirror's files load from the site's own host, and the code box shows the
  lesson's code with line numbers

#### Scenario: CodeMirror missing

- **WHEN** CodeMirror's file fails to load on a lesson page
- **THEN** the lesson's code is in the earlier code box with its colours and line numbers, he
  can edit it, and Download still works

### Requirement: Typing keeps his layout

In the code box, Enter SHALL start the new line with the same indent as the line before,
typing a bracket SHALL NOT move the line it is on, no single key SHALL delete a whole line, and
Shift-Tab SHALL move the focus back out of the box.

#### Scenario: A new line inside a block

- **WHEN** the cursor is at the end of an indented line and the learner presses Enter
- **THEN** the new line starts with the same indent

#### Scenario: Typing a closing brace

- **WHEN** the learner types `}` at the end of an indented line
- **THEN** the line's indent stays as it was

#### Scenario: Ctrl-D

- **WHEN** the learner presses Ctrl-D in the code box
- **THEN** his code stays as it was

#### Scenario: Shift-Tab

- **WHEN** the learner presses Shift-Tab in the code box
- **THEN** the focus moves to the control before the box
