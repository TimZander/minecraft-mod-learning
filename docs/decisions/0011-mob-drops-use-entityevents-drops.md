---
status: accepted
date: 2026-12-12
decision-makers: the builder (Claude), on the owner's instruction to check every KubeJS name against the 2101.7.x source
---
# Mob drops use EntityEvents.drops, checked against the KubeJS 2101 source

## Context and Problem Statement

Lesson 6 makes a zombie drop something extra. `design.md` left the choice open: KubeJS's loot
API for 1.21 is poorly documented, and the wiki pages for several 1.21 events are unwritten. A
name that doesn't exist in KubeJS 2101.7 would make the lesson fail in the game, where the
learner can't tell why.

## Considered Options

- `EntityEvents.drops('minecraft:zombie', e => e.addDrop(item))`
- `EntityEvents.death` plus spawning an item at the mob's position
- A loot-table modification event (`ServerEvents.entityLootTables` in older KubeJS, or LootJS)

## Decision Outcome

Chosen option: `EntityEvents.drops`, because the KubeJS source on branch 2101 (commit
ba1f722, mod_version 2101.7.2) defines it (`EntityEvents.ENTITY_DROPS`, "drops"), its event
has `addDrop(ItemStack)`, and `KubeJSEntityEventHandler.livingDrops` copies the added drops
back into NeoForge's `LivingDropsEvent`, so they drop like normal loot. `death` would need
entity spawning, two more ideas than the lesson's budget. No loot-table event exists in the
2101 `ServerEvents`, and LootJS is another mod to install.

Every other name the lessons use was checked the same way; `site/lessons/lessons.js` lists
each one with the source file it was found in.

### Consequences

- Good, because the lesson is two lines inside the event, leaving room for its two ideas (if
  and random).
- Good, because the evidence is written next to the code, so a later KubeJS bump can be
  rechecked.
- Bad, because the source shows the name exists, not that the game behaves as expected: only
  the owner's UAT in Minecraft can confirm the lesson works.
