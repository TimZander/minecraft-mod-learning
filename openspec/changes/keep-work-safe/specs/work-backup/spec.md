# work-backup Specification

## Purpose

Keep the learner's saved work from being lost: ask the browser to keep it, and let him save all
of it to one backup file and put that file back later, on this computer or another.

## ADDED Requirements

### Requirement: The site asks the browser to keep its data

When a page saves the learner's work (code, a done mark, a painting or his name), and the
browser offers persistent storage and hasn't already granted it, the site SHALL ask the browser
to keep the site's data, at most once per page visit. A refusal, or a browser that doesn't offer
it, SHALL change nothing else on the page.

#### Scenario: First edit on a page

- **WHEN** the learner changes lesson 3's code in a browser that offers persistent storage and
  hasn't granted it
- **THEN** the site asks the browser to keep its data, once, however many more edits he makes
  on that page

#### Scenario: Browser says no

- **WHEN** the browser refuses to keep the site's data
- **THEN** his edit is still saved and the page shows no error

#### Scenario: Already kept

- **WHEN** the browser has already granted persistent storage to the site
- **THEN** the site doesn't ask again

### Requirement: All work can be saved to a backup file

The home page SHALL have a "Save a backup" button that downloads one file, named with the date
it was saved, holding all of the learner's saved work in this browser: his edited code for each
lesson, his done marks, his kept paintings and his name. It SHALL be made in the page, with no
request to a server.

#### Scenario: Saving a backup

- **WHEN** the learner has edited lessons 1 and 4, marked lesson 1 done, painted the diamond and
  typed his name, and presses "Save a backup"
- **THEN** a file is downloaded whose name holds the day's date, and loading it into an empty
  browser brings back those two lessons' code, the done mark, the painting and the name

#### Scenario: Nothing saved yet

- **WHEN** the learner presses "Save a backup" before saving any work
- **THEN** a backup file is still downloaded, and loading it leaves every lesson at its starter
  code with nothing marked done

### Requirement: A backup can be loaded after asking

The home page SHALL have a "Load a backup" button that lets the learner pick a backup file and,
after asking him, SHALL replace all his saved work in this browser with the backup's: work the
backup doesn't hold is forgotten. If he declines, nothing SHALL change. Afterwards the page
SHALL show the loaded name and done marks.

#### Scenario: Loading on a new computer

- **WHEN** the learner loads his backup on a computer where he has never used the site, and
  agrees
- **THEN** the home page greets him by name, shows his done lessons as done, and each lesson
  opens with his code

#### Scenario: Changing his mind

- **WHEN** the learner picks a backup file and declines when asked
- **THEN** his saved work stays as it was

#### Scenario: Work the backup doesn't have

- **WHEN** the learner has edited lesson 5 in this browser and loads a backup in which lesson 5
  has its starter code, and agrees
- **THEN** lesson 5 opens with its starter code

### Requirement: A bad backup file changes nothing

The site SHALL treat a backup file as untrusted. It SHALL refuse the whole file, change no saved
work and say the file isn't a backup it can load, when the file is over 1,000,000 characters,
isn't a backup made by the site, names a lesson or painting choice the site doesn't have, has
code over 64,000 characters, a painting that isn't 256 cells (each a colour or see-through) with
at least one colour, or a name that is empty or over 40 characters.

#### Scenario: Some other file

- **WHEN** the learner picks a photo, or a text file that isn't a backup
- **THEN** the page says the file isn't a backup it can load, and his work stays as it was

#### Scenario: A lesson the site doesn't have

- **WHEN** a backup file holds code for lesson 99
- **THEN** the page refuses the file and his work stays as it was

#### Scenario: A broken painting

- **WHEN** a backup file holds a diamond painting of 255 cells
- **THEN** the page refuses the file and his work stays as it was

### Requirement: Loaded code is shown, never run

Code from a backup file SHALL only ever be saved and later put in a lesson's editor as plain
text: the site SHALL NOT run it or insert it into the page as HTML. A name from a backup SHALL
be shown as text.

#### Scenario: HTML in a backup

- **WHEN** a backup holds `<img src=x onerror=alert(1)>` as lesson 2's code and as the name,
  and the learner loads it and opens lesson 2
- **THEN** the greeting and the editor show that text as typed, and no script runs
