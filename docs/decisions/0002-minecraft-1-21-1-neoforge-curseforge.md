---
status: accepted
date: 2026-12-11
decision-makers: the owner
---
# Target Minecraft 1.21.1 with NeoForge, installed through CurseForge

## Context and Problem Statement

KubeJS supports only some Minecraft versions and loaders, and the lessons' code must match
one of them exactly. The owner asked for the latest 1.21.x the learner can use; he launches
modded Minecraft from the CurseForge app.

## Considered Options

- Minecraft 1.21.1 + NeoForge + KubeJS 2101.7.x
- A newer Minecraft version with a beta KubeJS build
- Fabric as the loader

## Decision Outcome

Chosen option: "Minecraft 1.21.1 + NeoForge + KubeJS 2101.7.x", because it is the newest
combination with a stable KubeJS release and the one most KubeJS addons and examples target;
newer builds are betas. CurseForge installs it in a few clicks.

### Consequences

- Good, because lessons are written against one stable version.
- Bad, because a CreativeMode mod made for another version won't run in the same profile.
