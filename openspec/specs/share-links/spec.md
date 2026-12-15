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

- **WHEN** the learner presses "Share" on lesson 10 with the diamond chosen and painted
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

### Requirement: All changed lessons can be shared for review

The home page SHALL have a "Share for review" button that makes a link to the review page
holding the code of every lesson whose saved code differs from its starter code, and which
lessons are marked done, encoded in base64url after `#r=`. It SHALL copy the link like a lesson
share link. The link SHALL NOT hold his name or paintings. A review link is not a lesson share
link: the rules for opening a share link don't apply to it.

#### Scenario: Making a review link

- **WHEN** the learner has edited lessons 1 and 3, marked lesson 1 done, and presses "Share for
  review"
- **THEN** a link to the review page is copied, and the page says it was copied

#### Scenario: Clipboard refused

- **WHEN** the learner presses "Share for review" and the browser refuses clipboard access
- **THEN** the page shows the link selected in a box and asks him to copy it

#### Scenario: Nothing changed yet

- **WHEN** the learner presses "Share for review" with no lesson changed from its starter code
- **THEN** no link is copied, and the page says there is no changed code to share yet

### Requirement: The home page says who can read a review link

Next to "Share for review" the home page SHALL say that anyone with the link can read his code.

#### Scenario: Who can read it

- **WHEN** the learner opens the home page
- **THEN** next to "Share for review" it says that anyone with the link can read his code

### Requirement: A review link has a size limit

If the data after `#r=` would be over 16,000 characters, the home page SHALL make no link and
say the work is too big for one link, and that each lesson can still be shared from its own
page.

#### Scenario: Too big for one link

- **WHEN** the learner presses "Share for review" with code so long the link would pass 16,000
  characters
- **THEN** no link is copied, and the page says to share lessons one at a time instead

### Requirement: The review page shows the work read-only

Opening a review link SHALL show, for each lesson in order, its number and title, whether it was
marked done, and either its shared code, coloured and read-only, or that it wasn't changed from
the starter code. The page SHALL say that reading it changes nothing in this browser.

#### Scenario: A teacher opens the link

- **WHEN** a teacher opens a review link holding lessons 1 and 3, with lesson 1 marked done
- **THEN** the page shows lesson 1 as done with its code, lesson 3 with its code, the other
  lessons as not changed, and a note that reading it changes nothing in this browser

#### Scenario: Code can't be edited there

- **WHEN** the teacher clicks into lesson 3's code on the review page and types
- **THEN** the code doesn't change

### Requirement: Reviewing changes nothing saved

Opening and reading a review link SHALL NOT change any code, done mark, painting or name saved
in the reviewer's browser. The shared data SHALL stay in the address bar, so the reviewer can
reload or bookmark the page.

#### Scenario: A parent who uses the site too

- **WHEN** a parent who has edited lesson 3 in this browser opens a review link holding a
  different lesson 3
- **THEN** opening lesson 3's own page afterwards still shows the parent's code

#### Scenario: Reloading the review page

- **WHEN** the reviewer reloads the review page
- **THEN** it shows the same work again

#### Scenario: A second link in the same tab

- **WHEN** a teacher has one student's review link open and pastes another student's review
  link into the same tab
- **THEN** the page shows the second student's work only

### Requirement: Review data stays out of server requests

The reviewed work SHALL travel only in the part of the link after `#`, and the site SHALL make
no request to build or open a review link.

#### Scenario: Opening a review link

- **WHEN** someone opens a review link
- **THEN** the request to the site holds no part of the shared code

### Requirement: Review code is shown, never run

Code in a review link SHALL be shown as plain text: the site SHALL NOT run it or insert it into
the page as HTML.

#### Scenario: HTML in a review link

- **WHEN** a review link holds `<img src=x onerror=alert(1)>` as lesson 2's code
- **THEN** the review page shows that text as typed and no script runs

### Requirement: Broken review links fail safely

The review page SHALL show no work and say the link didn't work when its data can't be decoded,
is over 16,000 characters, decodes to over 64,000 characters, names a lesson the site doesn't
have, or holds code or done marks that aren't text and lesson numbers. A review page opened with
no data SHALL say to open it from a review link.

#### Scenario: Cut-off review link

- **WHEN** someone opens a review link with the end cut off
- **THEN** the page says the link didn't work and shows no code

#### Scenario: A lesson the site doesn't have

- **WHEN** a review link holds code for lesson 99
- **THEN** the page says the link didn't work and shows no code

#### Scenario: No data

- **WHEN** someone opens the review page with nothing after `#r=`
- **THEN** the page says to open it from a review link

### Requirement: Links made before the renumbering follow their lesson

A share link or review link made before lessons 2–7 became lessons 5–10 SHALL be read with its
lessons' new numbers; one naming a lesson over 7 SHALL be refused as broken.

#### Scenario: An old wand link

- **WHEN** someone opens, on lesson 4's page, a share link made when "Magic wand" was lesson 4
- **THEN** the page says the link didn't work here because it is for lesson 7 now, links to
  lesson 7 with the shared code, and lesson 4's code is unchanged

#### Scenario: Following it

- **WHEN** someone follows that link to lesson 7 and agrees to load it
- **THEN** lesson 7's editor shows the shared wand code

#### Scenario: An old link naming lesson 8

- **WHEN** someone opens a link made with the old numbers that names lesson 8
- **THEN** the page says the link didn't work

#### Scenario: An old review link

- **WHEN** a teacher opens a review link made when "Your own recipe" was lesson 2
- **THEN** the review page shows that code under lesson 5, "Your own recipe"

### Requirement: A link for another lesson points to it

A lesson share link opened on another lesson's page fails safely, as a link for another lesson,
and the page SHALL also say which lesson it is for and link to that lesson with the shared
work. A link naming a lesson the site doesn't have SHALL fail as broken, with no such link.

#### Scenario: Pasted on the wrong page

- **WHEN** someone opens a share link made on lesson 8 on lesson 2's page
- **THEN** the page says the link didn't work here, says it is for lesson 8, links there, and
  lesson 2's code is unchanged

#### Scenario: A lesson that doesn't exist

- **WHEN** someone opens a share link naming lesson 11 on lesson 2's page
- **THEN** the page says the link didn't work and links to no other lesson
