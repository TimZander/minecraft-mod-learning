---
status: accepted
date: 2026-12-15
decision-makers: the owner
---
# Ask the browser to keep the site's data on the first save, and back up to one JSON file

## Context and Problem Statement

All work lives in one browser's `localStorage` (ADR 0005). A browser can clear it by itself when
the disk is nearly full, and clearing the browser or changing computers loses it. The owner asked
for both protections on 2026-12-15 (`keep-work-safe`).

## Considered Options

When to ask for persistent storage (`navigator.storage.persist()`):

- On the first saved piece of work on each page, without waiting for the answer
- On every page load
- From a button

How to keep a copy:

- One JSON file with all work, saved and loaded from the home page
- A zip of the files
- The share link (one lesson at a time, and a link is easy to lose)

## Decision Outcome

Chosen options: ask on the first saved piece of work, and one JSON file
(`mod-lessons-backup-YYYY-MM-DD.json`, the computer's own date). Firefox shows a question for
persistent storage, so asking only once he has made something means a visitor who only reads
never sees it, and not waiting means his edit is saved whatever the answer. JSON is the
simplest file the page can write and check. A backup is checked in full before anything is
written, and a failed write puts the old work back.

### Consequences

- Good, because work survives the browser clearing space, and a backup moves it to any computer.
- Good, because loading a backup makes every other open page of the site reload, so a lesson
  left open in another tab can't write its old code over the backup.
- Bad, because the learner has to remember to save a backup; nothing reminds him.
