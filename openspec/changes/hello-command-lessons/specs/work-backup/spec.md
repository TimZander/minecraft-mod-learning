# work-backup delta

## ADDED Requirements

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

## MODIFIED Requirements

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
