# share-links Specification

## Purpose
Let the learner share a mod he made by sending one link, with the mod carried inside the link
itself, so no server, account or upload is needed.

## Requirements

### Requirement: A lesson's work can be shared as a link

Each lesson SHALL have a "Share" button that makes a link to the same lesson page holding the
learner's current code, encoded in base64url in the part of the link after `#`, and copies the
link to the clipboard. On the "Repaint Minecraft" lesson the link SHALL also hold the current
choice's name and, if he has kept a painting for it, that painting. If the data after `#s=` would
be over 16,000 characters, the page SHALL make no link and say the mod is too big to share.

#### Scenario: Making a link

- **WHEN** the learner presses "Share" on lesson 4
- **THEN** a link to lesson 4 is copied, and the page says it was copied

#### Scenario: Too big to share

- **WHEN** the learner presses "Share" with code so long its link would pass 16,000 characters
- **THEN** no link is copied, and the page says the mod is too big to share

#### Scenario: Sharing a painting

- **WHEN** the learner presses "Share" on lesson 7 with the diamond chosen and painted
- **THEN** opening the link and agreeing to load it shows the diamond chosen with his painting

### Requirement: A link can be copied by hand

When the page can't copy the link to the clipboard, it SHALL show the link in a box, selected,
and say to copy it by hand.

#### Scenario: Clipboard refused

- **WHEN** the learner presses "Share" and the browser refuses clipboard access
- **THEN** the page shows the link selected in a box and asks him to copy it

### Requirement: Shared work stays out of server requests

The shared work SHALL travel only in the part of the link after `#`, which browsers don't send
to the server, and the site SHALL make no request to build or open a share link.

#### Scenario: Opening a link

- **WHEN** someone opens a share link
- **THEN** the request to the site holds no part of the shared code

### Requirement: Opening a link asks before replacing work

Opening a share link SHALL ask the person before loading the shared work. If he agrees, the
shared code SHALL replace what is in the editor and his saved code for that lesson, and a shared
painting SHALL replace his painting for that choice; a link with no painting leaves his
paintings alone. If he declines, nothing SHALL change. Either way, the shared data SHALL be
removed from the address bar, so reloading the page doesn't ask again.

#### Scenario: Learner has his own edits

- **WHEN** the learner has edited lesson 4 and opens a friend's share link for lesson 4
- **THEN** the page asks whether to load the friend's version, and his own version stays
  saved if he says no

#### Scenario: Agreeing to load

- **WHEN** the learner agrees to load a friend's lesson 4 link and later reopens lesson 4
  without the link
- **THEN** the editor shows the friend's code

#### Scenario: Reloading after answering

- **WHEN** the learner answers the question and then reloads the page
- **THEN** the page doesn't ask again

### Requirement: Shared code is shown, never run

Shared code SHALL be put in the editor as plain text: the site SHALL NOT run it or insert it
into the page as HTML. The page SHALL tell the person to use links only from people he trusts,
because the code runs in his game once downloaded.

#### Scenario: Code with HTML in it

- **WHEN** a share link holds `<img src=x onerror=alert(1)>` as its code
- **THEN** the editor shows that text as typed and no script runs

#### Scenario: Trust note

- **WHEN** someone opens a share link
- **THEN** the page says to download shared code only from people he trusts

### Requirement: Broken links fail safely

A share link SHALL leave the editor and saved work unchanged, say the link didn't work, and
remove the shared data from the address bar when its data can't be decoded, is for another
lesson, is over 16,000 characters, decodes to over 64,000 characters, or holds a painting that
isn't 256 cells (each a colour or see-through) for a choice the lesson offers. The owner
confirmed both limits (open question 1; ADR 0014).

#### Scenario: Cut-off link

- **WHEN** someone opens a share link with the end cut off
- **THEN** the page says the link didn't work and the editor keeps its code

#### Scenario: Link for another lesson

- **WHEN** someone opens lesson 2's page with a link made on lesson 5
- **THEN** the page says the link didn't work and the editor keeps lesson 2's code

#### Scenario: Oversize link

- **WHEN** someone opens a share link whose data is over 16,000 characters, or which
  decompresses to over 64,000 characters
- **THEN** the page says the link didn't work and the editor keeps its code
