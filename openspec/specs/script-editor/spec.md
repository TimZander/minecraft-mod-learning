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
