# texture-painter Specification

## Purpose
Let the learner draw his own 16x16 pixel-art textures in the page and put them in his
download, so he can give vanilla Minecraft items and blocks a new look.

## Requirements

### Requirement: Pixel painter draws 16x16 pictures

The "Repaint Minecraft" lesson SHALL have a pixel painter: a 16x16 grid, shown large, where
clicking or dragging over cells paints them with the chosen colour.

#### Scenario: Painting

- **WHEN** the learner picks red and drags across three cells
- **THEN** those three cells turn red

### Requirement: Painter has colours, an eraser and a fill

The painter SHALL offer a palette of at least 16 colours plus a colour picker for any colour,
an eraser that makes a cell see-through, and a button that fills the whole grid with the
chosen colour.

#### Scenario: Erasing

- **WHEN** the learner uses the eraser on a painted cell
- **THEN** the cell shows the see-through checkerboard

### Requirement: Painter is set up for one vanilla item or block

The learner SHALL choose which vanilla item or block to repaint from a list the lesson
offers. The painter SHALL show the grid titled with that choice's name, holding his saved
painting for it, or blank if he has none. The lesson SHALL open on the choice he used last, or
the first in the list.

#### Scenario: Choosing diamond the first time

- **WHEN** the learner chooses the diamond from the list and has never painted it
- **THEN** the painter shows a blank grid titled with the diamond's name

#### Scenario: Opening the lesson again

- **WHEN** the learner chooses dirt, leaves the page, and opens the lesson again
- **THEN** the painter shows dirt

#### Scenario: Switching between choices

- **WHEN** the learner paints the diamond, switches to dirt, and switches back to the diamond
- **THEN** the grid shows his diamond painting again

### Requirement: Painting goes into the download

The lesson's "Download" SHALL put every painting the learner has kept in the zip, each as a
16x16 PNG at the path that replaces that vanilla texture through KubeJS,
`kubejs/assets/minecraft/textures/<item or block>/<name>.png`. A choice with no painting adds
no file.

#### Scenario: Repainted diamond

- **WHEN** the learner paints a picture for the diamond and presses "Download"
- **THEN** the zip holds a 16x16 PNG of his picture at
  `kubejs/assets/minecraft/textures/item/diamond.png`

#### Scenario: Two paintings

- **WHEN** the learner has painted the diamond and dirt, and never painted the apple
- **THEN** the zip holds `textures/item/diamond.png` and `textures/block/dirt.png` under
  `kubejs/assets/minecraft/`, and nothing for the apple

### Requirement: Paintings are kept

The site SHALL keep the learner's painting for each choice in the same browser until he clears
it. A painting is kept once at least one of its cells has a colour; choosing an item, or a grid
whose every cell is see-through, keeps nothing.

#### Scenario: Everything erased

- **WHEN** the learner paints one cell of the apple and then erases it
- **THEN** the apple has no kept painting, and "Download" adds no file for it

#### Scenario: Coming back to a painting

- **WHEN** the learner paints the diamond, leaves the page and comes back to it
- **THEN** his painting is still on the grid

### Requirement: A painting can be cleared

The painter SHALL have a "Clear" button that, after the learner confirms, makes every cell of
the current choice see-through and forgets its saved painting.

#### Scenario: Clearing the diamond

- **WHEN** the learner presses "Clear" on his diamond painting and confirms
- **THEN** the grid is blank, and it is still blank when he comes back to the diamond

#### Scenario: Changing his mind

- **WHEN** the learner presses "Clear" and does not confirm
- **THEN** his painting stays as it was
