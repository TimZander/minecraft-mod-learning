# script-editor delta

## ADDED Requirements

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

## MODIFIED Requirements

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
