---
status: accepted
date: 2026-12-15
decision-makers: the owner
---
# The /hello lessons use basicPublicCommand, share one script file, and rely on /reload

## Context and Problem Statement

Lessons 2–4 (ADR 0021) build one `/hello` chat command, one idea at a time. KubeJS 2101 offers
two ways to make a command, and the lessons have to say how a changed command is loaded.

## Considered Options

- `ServerEvents.basicPublicCommand('hello', event => { ... })`
- `ServerEvents.commandRegistry` with Brigadier's `Commands.literal(...).executes(...)`
- One script file per lesson, or one file the three lessons share

## Decision Outcome

Chosen options: `basicPublicCommand`, and one file, `kubejs/server_scripts/lesson2_hello.js`.

- `basicPublicCommand` looks like lesson 1's event and gives `event.player` the same way. KubeJS
  registers `/<name>` for every such handler, for everyone, and shows an error in the handler
  as a failed command (KubeJS 2101 at ba1f722: command/KubeJSCommands.java,
  plugin/builtin/event/ServerEvents.java, server/BasicCommandKubeEvent.java). Brigadier's
  builder needs chained calls, a return value and an argument object: three new things in a
  lesson meant to add one.
- With a file per lesson, two files would both register `/hello` and the last one loaded would
  win. With one file, sending lesson 3 replaces lesson 2's command.
- `/reload` is enough: KubeJS runs the server scripts again, the commands are rebuilt, and
  NeoForge sends the new command list to every player (MinecraftServer.java.patch). The vanilla
  step couldn't be read, so the owner checks it once in the game.

### Consequences

- Good, because each change shows up after `/reload` and `/hello`, without leaving the world.
- Bad, because a lesson file named `lesson2_…` also holds lessons 3 and 4's code.
- Bad, because if the in-game check fails, the steps go back to leaving and rejoining.

### Confirmation

The owner's in-game check passed on 2026-12-16: after sending lesson 2, `/reload` and then
`/hello` worked without leaving the world. The steps stay as they are.
