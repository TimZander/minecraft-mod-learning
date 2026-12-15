---
status: accepted
date: 2026-12-13
decision-makers: the owner
---
# "Send to game" writes lesson files straight into the profile folder

## Context and Problem Statement

Every lesson ended with: download a zip, open the Downloads folder, open the zip, drag its
`kubejs` folder onto the profile folder, and choose Replace. That is five steps a 10-year-old
repeats every lesson, and the one most likely to go wrong ("Extract All" makes a folder KubeJS
never reads). The owner asked for a simpler setup and chose this option after a prototype
(issue 2).

## Considered Options

- "Send to game": the File System Access API (`showDirectoryPicker`) in Chrome and Edge, with
  the folder remembered in IndexedDB; Download stays for other browsers
- Keep only Download and improve the unzip steps
- A small helper program on the computer that watches the Downloads folder

## Decision Outcome

Chosen option: "Send to game", because it turns five steps into one press after a single
folder pick. It needs nothing installed and makes no request to any server. The learner uses
Windows with Chrome or Edge (ADR 0014), which both support it.

### Consequences

- Good, because a lesson's files land in the right folders every time, with no zip handling.
- Good, because Firefox and Safari still get Download, unchanged.
- Bad, because the browser asks for permission again after it restarts. A page can't turn that
  off.
- Neutral, for safety: it writes only the fixed lesson paths (from `lessons.js` and the
  painter's choices) under the folder he picked, and only when he presses the button. Shared
  code reaches the game the same way a download would, after the share link's confirm.
