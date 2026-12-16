## ADDED Requirements

### Requirement: Each idea has a Tell me more

Each idea on a lesson SHALL have a "Tell me more" button that shows, below the idea, a longer
explanation of it in short sentences with a small code example, hidden until pressed. Pressing
the button again SHALL hide it. No longer explanation SHALL give away a challenge's answer.

#### Scenario: Opening Tell me more

- **WHEN** the learner presses "Tell me more" under lesson 8's idea "Loop"
- **THEN** a longer explanation of loops with a code example appears below the idea

#### Scenario: Closing it again

- **WHEN** the learner presses "Tell me more" twice under the same idea
- **THEN** the longer explanation is hidden again

#### Scenario: Counting up in lesson 3

- **WHEN** the learner opens "Tell me more" under lesson 3's idea "Variable"
- **THEN** it explains `next = next + 1` step by step: first work out the right side, then put
  the answer in the box on the left

### Requirement: A Concepts page lists every idea

The site SHALL have a Concepts page listing every idea of every lesson, in lesson order, each
with its name, the Scratch block it resembles, its longer explanation, its example and a link
to the lesson that teaches it. The home page and every lesson page SHALL link to it.

#### Scenario: Looking an idea up

- **WHEN** the learner opens the Concepts page
- **THEN** he sees every lesson's ideas in lesson order, and the idea "Loop" links to lesson 8

#### Scenario: Getting there

- **WHEN** the learner is on the home page or on any lesson
- **THEN** the page has a link to the Concepts page

### Requirement: Lessons have a section bar

Each lesson page SHALL have a bar that stays at the top of the window while he scrolls, with a
link to each part the lesson has: Goal, Ideas, How it works, Code, Try it, Challenge, and
Explore more only where the lesson has one. Following a link SHALL show that part's heading
below the bar, not under it.

#### Scenario: Jumping to the challenge

- **WHEN** the learner presses the bar's Challenge link on lesson 1
- **THEN** the page scrolls to the challenge, its heading is visible below the bar, and the bar
  is still at the top

#### Scenario: A lesson with no Explore more

- **WHEN** the learner opens lesson 5, which has no "Explore more" part
- **THEN** the bar has no Explore link

### Requirement: The section bar fits small windows

On a window 1024 pixels wide and on one 375 pixels wide, the section bar SHALL show all its
links, and the lesson page SHALL NOT scroll sideways.

#### Scenario: On a phone

- **WHEN** the learner opens lesson 1 in a window 375 pixels wide
- **THEN** every link of the section bar is on screen and the page does not scroll sideways

### Requirement: Lesson 3 tries a fixed position

After the step that types `/hello` four times, lesson 3's steps SHALL have him change
`messages[next]` to `messages[1]`, then `messages[0]`, then `messages[5]`, sending to the game,
typing `/reload` and `/hello` each time, and say what each shows. A last step SHALL have him put
`messages[next]` back. Lesson 3 SHALL NOT pick anything at random.

#### Scenario: Reading the steps

- **WHEN** the learner reads lesson 3's steps
- **THEN** after typing `/hello` four times, they try `messages[1]` (always the second
  message), `messages[0]` (always the first) and `messages[5]` (past the end of the list: the
  chat says `null`), then put `messages[next]` back

#### Scenario: No random yet

- **WHEN** the learner reads lesson 3's text and starter code
- **THEN** neither uses `Math.random`

### Requirement: Lesson 8 plays with the equation

Lesson 8, "Item rain", SHALL end with an "Explore more" part, marked as extra credit, about the
equation in `offset(i - 5, 6, 0)`. It SHALL give at least three changes to that equation to
try, each saying what he will see, and at least one SHALL use a random number, saying that
random numbers came in lesson 4. It SHALL link to where to read more.

#### Scenario: Reading lesson 8's Explore more

- **WHEN** the learner reaches the end of lesson 8
- **THEN** an "Explore more" part says it is extra credit, gives changes to the equation such
  as `i * 2 - 10` (a wider spread) and `offset(i, i, 0)` (a diagonal line going up), each with
  what he will see, and one change uses `Math.random()` and says random numbers came in lesson 4
