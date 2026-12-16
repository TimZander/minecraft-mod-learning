# script-editor delta

## ADDED Requirements

### Requirement: Matching brackets and quote marks are shown

While the code box has the focus and no text is selected, the box SHALL mark the bracket or
quote mark next to the cursor and its partner, and nothing else. It is the character just before
the cursor if that is one, else the one just after. Brackets are `( ) { } [ ]` in code; a quote
mark is the first or last character of a string. Moving away, or leaving the box, SHALL remove
the marks.

#### Scenario: The end of a lesson

- **WHEN** the learner clicks just after the `{` at the end of lesson 1's second line
- **THEN** that `{` and the `}` on the last line are marked, and no other character is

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

#### Scenario: Leaving the box

- **WHEN** a pair is marked and the learner clicks outside the code box
- **THEN** nothing is marked

### Requirement: A bracket or quote mark with no partner is shown as a mistake

When the bracket next to the cursor has no partner, or is closed by the wrong kind of bracket,
or the quote mark next to it opens a string that is never closed, the box SHALL mark that one
character in a different way from a matching pair, so a missing or extra bracket stands out.

#### Scenario: A missing closing bracket

- **WHEN** the learner deletes the last `}` of lesson 1 and puts the cursor just after the `{`
  on the second line
- **THEN** that `{` is marked as having no partner

#### Scenario: The wrong kind

- **WHEN** the code holds `(]` and the cursor is just after the `(`
- **THEN** the `(` is marked as having no partner

#### Scenario: A string left open

- **WHEN** the code holds `tell('Hello)` and the cursor is just after the `'`
- **THEN** that `'` is marked as having no partner
