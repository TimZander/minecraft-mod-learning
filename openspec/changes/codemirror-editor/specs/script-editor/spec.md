# script-editor delta

## ADDED Requirements

### Requirement: Matching brackets and quote marks are shown

While the code box has the focus and no text is selected, the box SHALL mark the bracket or
quote mark next to the cursor and its partner, and nothing else: the character just before the
cursor if it is one, else the one just after. Brackets are `( ) { } [ ]` in code; quote marks
are a string's opening quote and, if it has one, its closing quote. Otherwise, nothing SHALL
be marked. The depth colours below are not marks.

#### Scenario: A block

- **WHEN** the code is `run(() => {` on line 1, `go()` on line 2 and `})` on line 3, and the
  learner clicks just after the `{` on line 1
- **THEN** that `{` and the `}` on line 3 are marked, and no other character is

#### Scenario: Nested brackets

- **WHEN** the cursor is just after the `(` of `event.player.tell('Hi')`
- **THEN** that `(` and the `)` after `'Hi'` are marked, not the brackets around them

#### Scenario: A message

- **WHEN** the cursor is just after the opening `'` of `'Hello!'`
- **THEN** both `'` of `'Hello!'` are marked

#### Scenario: Before wins

- **WHEN** the cursor is between the closing `'` and the `)` of `tell('Hi')`
- **THEN** both `'` are marked, and the brackets are not

#### Scenario: Away from brackets

- **WHEN** the cursor is in the middle of a word
- **THEN** nothing is marked

#### Scenario: In a string or a comment

- **WHEN** the cursor is just before the `(` in `'Hi :('`, or just before a `{` in a comment
- **THEN** nothing is marked

#### Scenario: Selecting or leaving

- **WHEN** a pair is marked and the learner selects some text, or clicks outside the code box
- **THEN** nothing is marked

### Requirement: Brackets pair up the way the syntax check reads them

Brackets SHALL pair up in order: a closing bracket that doesn't fit the open bracket before
it, or an opening bracket never closed, has no partner. When the code doesn't compile and the
syntax check's message blames one bracket, that bracket SHALL have no partner and the others
SHALL pair up as if it weren't there, so the marks and the message agree.

#### Scenario: A missing closing bracket inside a block

- **WHEN** the code is `run(() => {` on line 1, `  if (ok) {` on line 2, `  go()` on line 3
  and `})` on line 4, so the check says the `{` on line 2 is never closed, and the cursor is
  just after the `{` on line 1
- **THEN** that `{` and the `}` on line 4 are marked as a pair

#### Scenario: The wrong kind

- **WHEN** the code is `( ] )` and the cursor is just after the `(`
- **THEN** the `(` and the last `)` are marked as a pair, and the `]` has no partner

#### Scenario: Untidy but correct

- **WHEN** the code compiles but its indenting is untidy, like `a(function() {` on line 1,
  `  b({` on line 2, `})` on line 3 and `  })` on line 4
- **THEN** every bracket has a partner: the `{` on line 2 pairs with the `}` on line 3

### Requirement: A bracket or quote mark with no partner is shown as a mistake

When the bracket next to the cursor has no partner, or the quote mark next to it opens a string
that is never closed, the box SHALL mark that one character in orange, at least 4.5:1 against
the code box's background and unlike a matching pair, also right after he types it.

#### Scenario: A missing closing bracket

- **WHEN** the code is `run(() => {` on line 1 and `go()` on line 2, and the cursor is just
  after the `{`
- **THEN** that `{` is marked as having no partner

#### Scenario: An extra closing bracket

- **WHEN** the code is `go() }` and the cursor is just after the `}`
- **THEN** the `}` is marked as having no partner

#### Scenario: Just typed

- **WHEN** the learner types `go(` and nothing after it
- **THEN** the `(` is marked as having no partner until he types the `)`, and then both are
  marked as a pair

#### Scenario: A string left open

- **WHEN** the code holds `tell('Hello)` and the cursor is just after the `'`
- **THEN** that `'` is marked as having no partner

### Requirement: Brackets are coloured by how deeply they are nested

The code box SHALL colour every bracket in code that has a partner by how deeply it is nested,
the same colour for both brackets of a pair, cycling through at least three colours, so pairs
can be told apart at a glance. A bracket with no partner SHALL have none of these colours.

#### Scenario: Nested pairs

- **WHEN** the code is `run(() => { go([1]) })`
- **THEN** the outer `( )`, the arrow's `( )`, the `{ }`, the `( )` of `go` and the `[ ]` each
  have one colour for both their brackets, and each pair's colour differs from the pair just
  outside it

#### Scenario: A bracket with no partner

- **WHEN** the code is `go() }`
- **THEN** the `( )` have a depth colour and the `}` has none

### Requirement: The code box runs on CodeMirror 5, copied into the site

The code box SHALL be built on CodeMirror 5, copied into `site/` with its licence and served
from the site itself, so the site still makes no third-party requests and needs no build step.
If CodeMirror can't load, the box SHALL fall back to the earlier code box, with colours, line
numbers, Tab and Escape, but without marks or depth colours.

#### Scenario: Loading a lesson

- **WHEN** someone opens a lesson page with the browser's network log open
- **THEN** CodeMirror's files load from the site's own host, and the code box shows the
  lesson's code with line numbers

#### Scenario: CodeMirror missing

- **WHEN** CodeMirror's file fails to load on a lesson page
- **THEN** the lesson's code is in the earlier code box with its colours and line numbers, he
  can edit it, and Download still works

### Requirement: Typing keeps his layout

In the code box, Enter SHALL start the new line with the same indent as the line before,
typing a bracket SHALL NOT move the line it is on, no single key SHALL delete a whole line, and
Shift-Tab SHALL move the focus back out of the box.

#### Scenario: A new line inside a block

- **WHEN** the cursor is at the end of an indented line and the learner presses Enter
- **THEN** the new line starts with the same indent

#### Scenario: Typing a closing brace

- **WHEN** the learner types `}` at the end of an indented line
- **THEN** the line's indent stays as it was

#### Scenario: Ctrl-D

- **WHEN** the learner presses Ctrl-D in the code box
- **THEN** his code stays as it was

#### Scenario: Shift-Tab

- **WHEN** the learner presses Shift-Tab in the code box
- **THEN** the focus moves to the control before the box
