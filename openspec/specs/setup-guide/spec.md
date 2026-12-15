# setup-guide Specification

## Purpose
Get the learner from a fresh CurseForge app to a Minecraft instance that runs KubeJS scripts,
and show him where his scripts go and how to reload them.

## Requirements

### Requirement: Setup guide names the game setup

The site SHALL have a setup guide page that names the exact game setup the lessons are written
for: Minecraft Java 1.21.1, the NeoForge loader for 1.21.1 (21.1), and KubeJS 2101.7. It SHALL
tell him to add KubeJS with the app's Install button, which picks the file for his profile, and
then to check that the installed KubeJS's version starts with 2101.7; he never picks a file
from a list.

#### Scenario: Versions are stated

- **WHEN** the learner opens the setup guide
- **THEN** the page shows "1.21.1", "NeoForge" and "KubeJS 2101.7" in the first section he
  reads

### Requirement: Setup guide walks through the CurseForge app

The setup guide SHALL give numbered steps, in the CurseForge app, that create a custom
Minecraft 1.21.1 NeoForge profile, add KubeJS to it, and start the game once so KubeJS creates
its `kubejs` folder.

#### Scenario: Steps from a fresh install

- **WHEN** the learner follows the guide's steps in order, starting with the CurseForge app
  installed and no modded profile
- **THEN** the last step tells him what he should see to know it worked: the game reaches the
  title screen and a `kubejs` folder exists in the profile folder

### Requirement: Setup guide explains the kubejs folder

The setup guide SHALL show how to open the profile folder from the CurseForge app, and SHALL
name what each of `startup_scripts`, `server_scripts` and `assets` inside `kubejs` is for.

#### Scenario: Finding the folder

- **WHEN** the learner reads the folder section
- **THEN** it names the CurseForge menu item that opens the profile folder, and lists the three
  folders with one sentence on what goes in each

### Requirement: Setup guide explains how to load changed scripts

The setup guide SHALL say that a changed server script loads with the `/reload` command in a
world, a changed texture loads with F3+T or a restart, and a changed startup script loads only
after restarting the game.

#### Scenario: Reload rules

- **WHEN** the learner reads the reload section
- **THEN** it says to type `/reload` for `server_scripts` changes, to press F3+T or restart for
  `assets` changes, and to restart Minecraft for `startup_scripts` changes

### Requirement: Setup guide shows how to read script errors

The setup guide SHALL show where KubeJS reports a script error, so the learner can find the
file and line of a mistake.

#### Scenario: A broken script

- **WHEN** the learner has a script with a mistake in it and reads the errors section
- **THEN** it tells him where the error appears and that the message names the file and line

### Requirement: Setup guide shows how to put a download in place

The setup guide SHALL show, in numbered steps, how to put a lesson's zip into the profile
folder: open the zip, drag its `kubejs` folder onto the profile folder, and agree to merge or
replace files. It SHALL say that in Chrome or Edge, "Send to game" does this in one press.
Each lesson's in-game steps SHALL say to press "Send to game", or Download and these steps,
which they link to.

#### Scenario: First download

- **WHEN** the learner follows the steps with lesson 1's zip
- **THEN** the steps end with `kubejs/server_scripts/` in the profile folder holding lesson 1's
  script, not a new folder named after the zip

### Requirement: Setup guide links to the software it needs

The setup guide's first section SHALL link to each thing the learner must get before the
lessons: the CurseForge app's download page, the page to buy Minecraft Java Edition, and
KubeJS's page on CurseForge. The links SHALL be plain links that the learner clicks; the page
SHALL request nothing from those sites by itself.

#### Scenario: Getting the software

- **WHEN** the learner reads the guide's first section
- **THEN** it has a link to download the CurseForge app, a link to buy Minecraft Java Edition,
  and a link to KubeJS on CurseForge

### Requirement: Setup guide has a test mod that already works

The setup guide SHALL offer, after the steps for putting a download in place, a ready-made
test mod he downloads without writing code: `kubejs/server_scripts/lesson1_hello.js`, which
sends "Hello! Your mods are working." when a player joins. The guide SHALL say what he should
see when it works, and point to the errors section if he doesn't. The test mod uses lesson 1's
file name, so lesson 1's download replaces it.

#### Scenario: Trying the test mod

- **WHEN** the learner presses the test mod's download button on the setup guide
- **THEN** he gets a zip holding only `kubejs/server_scripts/lesson1_hello.js`, whose code sends
  "Hello! Your mods are working." when a player joins, and the guide's next steps say to put it
  in place, join the test world and look for that message in the chat

### Requirement: The test mod can be sent to the game

Where the browser can write to a picked folder, the setup guide's test mod SHALL also have a
"Send to game" button that works like a lesson's, so the learner picks his profile folder once,
before lesson 1.

#### Scenario: Sending the test mod

- **WHEN** the learner presses the test mod's "Send to game" button in Chrome and picks his
  profile folder
- **THEN** `kubejs/server_scripts/lesson1_hello.js` in that folder holds the test mod, and
  lesson 1's "Send to game" later writes to the same folder without asking which one

### Requirement: The first Send to game is done with a grown-up

Where the setup guide explains "Send to game", it SHALL say to do the first send, which picks
the profile folder, with a grown-up, and that later sends reuse that folder and need no help.

#### Scenario: Reading part 4

- **WHEN** the learner reads the setup guide's part about "Send to game"
- **THEN** it says to pick the profile folder with a grown-up the first time, and that after
  that one press is enough
