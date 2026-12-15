---
status: accepted
date: 2026-12-11
decision-makers: the owner
---
# Teach programming with KubeJS scripts

## Context and Problem Statement

The learner makes Minecraft Java mods with CreativeMode, which writes the mod for him from a
description, so he learns no programming. The site needs a way for him to write mods himself
that is real programming, works in Minecraft Java, and doesn't need a compiler to get started.

## Considered Options

- Datapacks (JSON and `.mcfunction` files, vanilla Minecraft)
- KubeJS scripts (JavaScript, run by the KubeJS mod)
- Java mods (Fabric or NeoForge, built with Gradle)

## Decision Outcome

Chosen option: "KubeJS scripts", because they are a general-purpose language (JavaScript) with
variables, functions, conditions and loops written the usual way, they can add items and
recipes and react to game events, and changing one needs no compiler: save, `/reload` or
restart.

### Consequences

- Good, because the learner writes real JavaScript, a language he can use outside Minecraft.
- Good, because there is no build toolchain to install.
- Bad, because the game needs a mod loader and KubeJS, so plain vanilla Minecraft won't run
  the lessons.
- Bad, because KubeJS's API changes between versions and its documentation is incomplete.
