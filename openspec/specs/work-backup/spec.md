# work-backup Specification

## Purpose
Keep the learner's saved work from being lost: ask the browser to keep it, and let him save all
of it to one backup file and put that file back later, on this computer or another.

## Requirements

### Requirement: The site asks the browser to keep its data

When a page saves the learner's work (code, a done mark, a painting or his name), and the
browser offers persistent storage and hasn't already granted it, the site SHALL ask the browser
to keep the site's data, at most once per page visit. The work SHALL be saved first, without
waiting for the browser's answer. A refusal, or a browser that doesn't offer it, SHALL change
nothing else on the page. Picking a painter choice, or housekeeping, SHALL NOT ask.

#### Scenario: First edit on a page

- **WHEN** the learner changes lesson 3's code in a browser that offers persistent storage and
  hasn't granted it
- **THEN** the site asks the browser to keep its data, once, however many more edits he makes
  on that page

#### Scenario: Browser says no

- **WHEN** the browser refuses to keep the site's data
- **THEN** his edit is still saved and the page shows no error

#### Scenario: Question not answered yet

- **WHEN** the browser's question about keeping data is still open and the learner leaves the
  page
- **THEN** his edit was already saved

#### Scenario: Already kept

- **WHEN** the browser has already granted persistent storage to the site
- **THEN** the site doesn't ask again

#### Scenario: Browser without the question

- **WHEN** the browser doesn't offer persistent storage
- **THEN** his edit is still saved and the page shows no error

#### Scenario: Only picking a choice

- **WHEN** the learner opens lesson 10 and only picks the dirt, painting nothing
- **THEN** the site doesn't ask the browser to keep its data

### Requirement: All work can be saved to a backup file

The home page SHALL have a "Save a backup" button that downloads one file, named with the date
it was saved, holding all of the learner's saved work in this browser: his edited code for each
lesson, his done marks, his kept paintings and his name. The file name SHALL use the computer's
own date. It SHALL be made in the page, with no request to a server. Next to the button the page
SHALL say what the file holds, his name included.

#### Scenario: Saving a backup

- **WHEN** the learner has edited lessons 1 and 4, marked lesson 1 done, painted the diamond and
  typed his name, and presses "Save a backup"
- **THEN** a file is downloaded whose name holds the day's date, and loading it into an empty
  browser brings back those two lessons' code, the done mark, the painting and the name

#### Scenario: Nothing saved yet

- **WHEN** the learner presses "Save a backup" before saving any work
- **THEN** a backup file is still downloaded, and loading it leaves every lesson at its starter
  code with nothing marked done

#### Scenario: What the file holds

- **WHEN** the learner opens the home page
- **THEN** next to "Save a backup" it says the file holds his code, done marks, paintings and
  name

### Requirement: A backup too big to load is not made

If the backup file would be over 1,000,000 characters, "Save a backup" SHALL make no file and
SHALL say his work is too big for a backup and which lesson has the most code. Every backup the
site makes SHALL be one it can load.

#### Scenario: One very long lesson

- **WHEN** lesson 2 holds 70,000 characters of code and the learner presses "Save a backup"
- **THEN** a backup is downloaded, and loading it brings lesson 2's code back

#### Scenario: Too much code for a backup

- **WHEN** the saved code adds up to over 1,000,000 characters, most of it in lesson 3, and the
  learner presses "Save a backup"
- **THEN** no file is downloaded, and the page says his work is too big and names lesson 3

### Requirement: A backup can be loaded after asking

The home page SHALL have a "Load a backup" button that lets the learner pick a backup file and,
after asking him, SHALL replace all his saved work in this browser with the backup's: work the
backup doesn't hold is forgotten. The question SHALL say that work saved in this browser and
not in the backup will be lost. If he declines, nothing SHALL change. Afterwards the home page
and any other open page of the site SHALL show the loaded work.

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

#### Scenario: A lesson open in another tab

- **WHEN** lesson 4 is open in another tab while the learner loads a backup with different
  lesson 4 code
- **THEN** that tab shows the backup's lesson 4 code, and his next edit there starts from it

### Requirement: A backup that can't be saved leaves the old work

If the browser won't save the backup's work, because storage is blocked or full, the page SHALL
say the backup couldn't be loaded, and SHALL put back the work that was saved before.

#### Scenario: Storage blocked

- **WHEN** the browser blocks local storage and the learner loads a good backup and agrees
- **THEN** the page says the backup couldn't be loaded in this browser

#### Scenario: Storage full part-way

- **WHEN** the browser stops saving part-way through loading a backup
- **THEN** the page says the backup couldn't be loaded, and his earlier work is still there

### Requirement: A bad backup file changes nothing

The site SHALL treat a backup file as untrusted. It SHALL refuse the whole file, change no saved
work and say the file isn't a backup it can load, when the file is over 1,000,000 characters,
isn't a backup made by the site, or holds anything that breaks the rules for a backup's
contents.

#### Scenario: Some other file

- **WHEN** the learner picks a photo, or a text file that isn't a backup
- **THEN** the page says the file isn't a backup it can load, and his work stays as it was

#### Scenario: A lesson the site doesn't have

- **WHEN** a backup file holds code for lesson 99
- **THEN** the page refuses the file and his work stays as it was

#### Scenario: One bad done mark

- **WHEN** a backup file's done marks are lesson 1 and the word "x"
- **THEN** the page refuses the whole file, and lesson 1's done mark is not loaded

#### Scenario: A broken painting

- **WHEN** a backup file holds a diamond painting of 255 cells
- **THEN** the page refuses the file and his work stays as it was

### Requirement: A backup's contents follow the site's rules

A backup SHALL name only lessons and painting choices the site has. Its code SHALL be text of
any length, its done marks lesson numbers, and each painting 256 cells (each a
colour or see-through) with at least one colour. Its name, if it has one, SHALL be text that
isn't blank and has at most 40 characters once spaces at its ends are removed.

#### Scenario: A name too long

- **WHEN** a backup file's name has 41 characters
- **THEN** the page refuses the file and his work stays as it was

#### Scenario: No name

- **WHEN** a backup file has no name in it, and the learner loads it and agrees
- **THEN** the home page greets him without a name

### Requirement: Loaded code is shown, never run

Code from a backup file SHALL only ever be saved and later put in a lesson's editor as plain
text: the site SHALL NOT run it or insert it into the page as HTML. A name from a backup SHALL
be shown as text.

#### Scenario: HTML in a backup

- **WHEN** a backup holds `<img src=x onerror=alert(1)>` as lesson 2's code and as the name,
  and the learner loads it and opens lesson 2
- **THEN** the greeting and the editor show that text as typed, and no script runs

### Requirement: Backups made before the renumbering load into the right lessons

A backup made before lessons 2–7 became lessons 5–10 SHALL load each lesson's code and done mark
into that lesson's new number. Such a backup naming a lesson over 7 SHALL be refused like any
other bad backup.

#### Scenario: An old backup

- **WHEN** the learner loads a backup made when "Your own recipe" was lesson 2 and was marked
  done
- **THEN** lesson 5, "Your own recipe", has his recipe and shows as done, and lesson 2 has its
  starter code

### Requirement: Housekeeping doesn't ask the browser

Moving saved work to its lesson's new number, or going on past a lesson's "finish the one
before first" note, SHALL NOT ask the browser to keep the site's data.

#### Scenario: Opening the site after the change

- **WHEN** the learner opens the site for the first time after the change, with old work saved,
  and doesn't edit anything
- **THEN** his work is moved and the site doesn't ask the browser to keep its data
