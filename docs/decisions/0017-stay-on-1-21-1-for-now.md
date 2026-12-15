---
status: accepted
date: 2026-12-15
decision-makers: the owner
---
# Stay on Minecraft 1.21.1 for now, not 26.1.2 or 26.2

Builds on [ADR 0002](0002-minecraft-1-21-1-neoforge-curseforge.md).

## Context and Problem Statement

The learner's normal Minecraft is Java 26.2. KubeJS has no 26.2 build. Its newest line,
KubeJS 8 (source branches `2601` and `2603`), targets 26.1.2 on NeoForge, and was listed as a
beta when checked on 2026-12-15. The CurseForge profile downloads its own Minecraft, so the
lessons' version doesn't depend on the version he plays.

## Considered Options

- Stay on 1.21.1 with KubeJS 2101.7
- Move to 26.1.2 with KubeJS 8
- Wait for KubeJS on 26.2

## Decision Outcome

Chosen option: stay on 1.21.1 for now. Every KubeJS name and painter texture is already checked
against 1.21.1, KubeJS 2101 is the more settled line, and most KubeJS help online is for
1.20.1 and 1.21.1.

### Consequences

- Good, because the lessons are ready for the UAT now.
- Bad, because blocks, items and mobs added after 1.21.1 aren't in the lessons' game.
- Revisit when the learner misses something newer, or when KubeJS has a stable build for 26.x.
  A first look found every KubeJS name the lessons use in KubeJS 8's source; a move is a new
  change that re-checks each name and texture and repeats the UAT.
