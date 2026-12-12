## Purpose

Let the learner draw his own 16x16 pixel-art textures in the page and put them in his
download, so he can give vanilla Minecraft items and blocks a new look.

## ADDED Requirements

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
offers, and the painter SHALL start from a blank grid named for that choice.

#### Scenario: Choosing diamond

- **WHEN** the learner chooses the diamond from the list
- **THEN** the painter shows a blank grid titled with the diamond's name

### Requirement: Painting goes into the download

The lesson's "Download" SHALL put the painting in the zip as a 16x16 PNG at the path that
replaces the chosen vanilla texture through KubeJS, `kubejs/assets/minecraft/textures/<item or
block>/<name>.png`.

#### Scenario: Repainted diamond

- **WHEN** the learner paints a picture for the diamond and presses "Download"
- **THEN** the zip holds a 16x16 PNG of his picture at
  `kubejs/assets/minecraft/textures/item/diamond.png`

### Requirement: Paintings are kept

The site SHALL keep the learner's painting for each choice in the same browser until he clears
it.

#### Scenario: Coming back to a painting

- **WHEN** the learner paints the diamond, leaves the page and comes back to it
- **THEN** his painting is still on the grid
