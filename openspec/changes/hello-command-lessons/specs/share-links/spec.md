# share-links delta

## ADDED Requirements

### Requirement: Links made before the renumbering follow their lesson

A share link or review link made before lessons 2–7 became lessons 5–10 SHALL be read with its
lessons' new numbers; one naming a lesson over 7 SHALL be refused as broken. Opened on the page
its lesson used to have, a lesson share link is for another lesson and fails safely, and the
page SHALL also say which lesson it is for now and link there with the shared work.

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

## MODIFIED Requirements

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
