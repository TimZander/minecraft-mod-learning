# script-editor delta

## ADDED Requirements

### Requirement: Matching brackets and quote marks are shown

While the code box has the focus and no text is selected, the box SHALL mark the bracket or
quote mark next to the cursor and its partner, and nothing else: the character just before the
cursor if it is one, else the one just after. Brackets are `( ) { } [ ]` in code; quote marks
are a string's opening quote and, if it has one, its closing quote. Otherwise, nothing SHALL
be marked.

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

- **WHEN** the cursor is next to the `(` in `'Hi :('`, or next to a `{` in a comment
- **THEN** nothing is marked

#### Scenario: Selecting or leaving

- **WHEN** a pair is marked and the learner selects some text, or clicks outside the code box
- **THEN** nothing is marked

### Requirement: Brackets pair up the way the syntax check reads them

A bracket the syntax check names in its message (never closed, nothing to close, or not
matching the bracket it closes) SHALL have no partner, and the other brackets SHALL pair up as
if it weren't there, so the marks and the message agree about where a bracket is missing.

#### Scenario: A missing closing bracket inside a block

- **WHEN** the code is `run(() => {` on line 1, `  if (ok) {` on line 2, `  go()` on line 3
  and `})` on line 4, so the check says the `{` on line 2 is never closed, and the cursor is
  just after the `{` on line 1
- **THEN** that `{` and the `}` on line 4 are marked as a pair

#### Scenario: The wrong kind

- **WHEN** the code is `( ] )` and the cursor is just after the `(`
- **THEN** the `(` and the last `)` are marked as a pair, and the `]` has no partner

### Requirement: A bracket or quote mark with no partner is shown as a mistake

When the bracket next to the cursor has no partner, or the quote mark next to it opens a string
that is never closed, the box SHALL mark that one character in a different way from a matching
pair, so a missing or extra bracket stands out.

#### Scenario: A missing closing bracket

- **WHEN** the code is `run(() => {` on line 1 and `go()` on line 2, and the cursor is just
  after the `{`
- **THEN** that `{` is marked as having no partner

#### Scenario: An extra closing bracket

- **WHEN** the code is `go() }` and the cursor is just after the `}`
- **THEN** the `}` is marked as having no partner

#### Scenario: A string left open

- **WHEN** the code holds `tell('Hello)` and the cursor is just after the `'`
- **THEN** that `'` is marked as having no partner
