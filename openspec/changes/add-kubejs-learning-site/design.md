# Design: KubeJS learning site

## Decisions already made by the owner

- KubeJS scripts rather than datapacks or Java mods (ADR 0001).
- Minecraft Java 1.21.1 + NeoForge + KubeJS through the CurseForge app (ADR 0002).
- A plain static site with no build step, served from `site/` by Cloudflare Pages (ADR 0003).

## Approach

- **Pages.** `site/index.html` (home: setup guide link + lesson list), `site/setup.html`, and
  one page per lesson, `site/lessons/1.html` … `5.html`. Shared `site/style.css` and
  `site/app.js`.
- **Lesson content as data.** Each lesson's files (path in the zip, starter text, binary
  texture) live in `site/lessons/lessons.js`, so adding a lesson means adding one entry and one
  page.
- **Editor.** A `<textarea>` with a line-number gutter and a Tab handler. No editor library:
  CodeMirror or Monaco would need a CDN or vendored copies, and a kid's first scripts are short.
- **Syntax check.** `new Function(code)` compiles the text without calling it, so a syntax
  error is reported and nothing runs. The browser's line number is offset by the wrapper and
  corrected. KubeJS runs scripts on Rhino, which accepts less modern JavaScript than a browser;
  lessons stay with `let`/`const`, arrow functions, `for` loops and template-free strings, which
  Rhino in KubeJS 7 accepts.
- **Zip.** A small store-only (uncompressed) zip writer with CRC-32 in `site/zip.js`: about 80
  lines, no dependency. The files are a few KB, so compression doesn't matter.
- **Textures.** 16×16 PNGs committed under `site/lessons/assets/`, fetched from the site's own
  origin and added to the zip.
- **Storage.** `localStorage`, every access wrapped in `try/catch`, keys
  `mml:done:<n>` and `mml:code:<n>`.
- **Tests.** Node's built-in test runner (`node --test`), no dependencies: the zip writer
  (output unzips with the right paths and bytes), the syntax checker (error and line), lesson
  data (every lesson has every part, paths under `kubejs/`), and a static check that no file in
  `site/` references another host. In-game behaviour can't be tested in CI: it is the UAT.

## Open questions (the change proceeds on the assumption given)

1. **Lesson list.** Are the five lessons ("Say hello", "Your own recipe", "Make an item",
   "Magic wand", "Item rain") the right first set, at the right difficulty?
   *Assumption:* yes.
2. **Progress only in one browser.** Is it fine that done marks and edited code stay in one
   browser on one computer, with no account?
   *Assumption:* yes; he uses one computer.
3. **Plain editor.** Is a plain text box without colour highlighting good enough for v1?
   *Assumption:* yes; highlighting can be a later change.
4. **Challenge answers.** Should a lesson's challenge have a "show me a hint" button?
   *Assumption:* no hints in v1; the owner helps.
5. **Learner's name.** Should the site greet the learner by name?
   *Assumption:* no name anywhere: the repository is public.

## Risks

- **KubeJS API drift.** Event and method names differ between KubeJS versions; the KubeJS wiki
  pages for several 1.21 events are still unwritten. Each lesson's code is checked in the game
  (UAT) before the change merges, and the guide pins the version.
- **No package-lock.json yet.** npm couldn't reach the registry from the session that wrote this
  change, so OpenSpec isn't installed, the change isn't pinned, and CI's `npm ci` fails until the
  owner runs `npm install` and commits the lock file.
