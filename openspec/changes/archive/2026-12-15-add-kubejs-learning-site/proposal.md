# Add the KubeJS learning site

## Why

The learner (10–13, has used Scratch) makes Minecraft mods on CreativeMode, which writes the
mod from a plain-English description. He gets a mod but learns no programming. This site
teaches him to write the mod himself, as KubeJS scripts: real JavaScript that runs in
Minecraft Java with nothing to compile.

## What changes

A first version of the site, served as static files from Cloudflare Pages:

- **Setup guide:** one page that gets Minecraft 1.21.1 + NeoForge + KubeJS running from the
  CurseForge app, and shows where scripts go.
- **Lessons:** a short, fixed sequence. Each one teaches one or two programming ideas, ties them
  to the Scratch blocks he already knows, and ends with something he can see in the game.
- **Script editor and download:** each lesson's code can be edited in the page, with colours,
  and downloaded as a zip that unzips straight into the Minecraft instance folder.
- **Texture painter:** draw 16x16 pixel art in the page to give a vanilla item or block a new
  look.
- **Share links:** a link that carries the learner's mod inside it, so a friend can open it.
- **Static site:** plain HTML, CSS and JavaScript in `site/`, with no build step and no
  third-party requests.

## Out of scope

- Accounts, a server, or progress synced between devices.
- Running KubeJS code in the browser (the game is where code runs).
- Java mods (Fabric or NeoForge in Java), datapacks, Bedrock add-ons.
- Custom block models or mobs.
- Saving progress across computers.

## Capabilities

- `setup-guide` (new)
- `lessons` (new)
- `script-editor` (new)
- `texture-painter` (new)
- `share-links` (new)
- `static-site` (new)
