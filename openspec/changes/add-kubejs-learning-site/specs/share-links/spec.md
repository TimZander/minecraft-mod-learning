## Purpose

Let the learner share a mod he made by sending one link, with the mod carried inside the link
itself, so no server, account or upload is needed.

## ADDED Requirements

### Requirement: A lesson's work can be shared as a link

Each lesson SHALL have a "Share" button that makes a link to the same lesson page holding the
learner's current code, and any painting, encoded in base64url in the part of the link after
`#`, and copies the link to the clipboard.

#### Scenario: Making a link

- **WHEN** the learner presses "Share" on lesson 4
- **THEN** a link to lesson 4 is copied, and the page says it was copied

### Requirement: Shared work stays out of server requests

The shared work SHALL travel only in the part of the link after `#`, which browsers don't send
to the server, and the site SHALL make no request to build or open a share link.

#### Scenario: Opening a link

- **WHEN** someone opens a share link
- **THEN** the request to the site holds no part of the shared code

### Requirement: Opening a link asks before replacing work

Opening a share link SHALL show the shared code in the editor only after the person agrees,
and SHALL keep his own saved code for that lesson unless he chooses to replace it.

#### Scenario: Learner has his own edits

- **WHEN** the learner has edited lesson 4 and opens a friend's share link for lesson 4
- **THEN** the page asks whether to load the friend's version, and his own version stays
  saved if he says no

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

A share link whose data can't be decoded, is for another lesson, or is longer than the site
accepts SHALL leave the editor unchanged and say the link didn't work.

#### Scenario: Cut-off link

- **WHEN** someone opens a share link with the end cut off
- **THEN** the page says the link didn't work and the editor keeps its code
