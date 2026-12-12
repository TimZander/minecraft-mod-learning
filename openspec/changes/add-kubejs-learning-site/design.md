# Design: KubeJS learning site

## Decisions already made by the owner

- KubeJS scripts rather than datapacks or Java mods (ADR 0001).
- Minecraft Java 1.21.1 + NeoForge + KubeJS through the CurseForge app (ADR 0002).
- A plain static site with no build step, served from `site/` by Cloudflare Pages (ADR 0003).
- Seven lessons: the first five plus "Mob drops" and "Repaint Minecraft" (ADR 0004).
- Progress, edits, paintings and the name stay in one browser, with no account (ADR 0005).
- The editor colours code in version 1 (ADR 0006).
- Each challenge has one hint button and never a full answer (ADR 0007).
- A pixel painter in the page, for giving vanilla items and blocks a new look (ADR 0008).
- The learner types his own name, kept only in his browser (ADR 0009).
- Work is shared as a base64url link, with the data after `#` (ADR 0010).

## Approach

- **Pages.** `site/index.html` (home: setup guide link + lesson list), `site/setup.html`, and
  one page per lesson, `site/lessons/1.html` … `7.html`. Shared `site/style.css` and
  `site/app.js`.
- **Lesson content as data.** Each lesson's files (path in the zip, starter text, binary
  texture) live in `site/lessons/lessons.js`, so adding a lesson means adding one entry and one
  page.
- **Editor.** A `<textarea>` with transparent text laid exactly over a `<pre>` that shows the
  same text coloured, plus a line-number gutter and a Tab handler. The colouring is a small
  hand-written tokenizer (comments, strings, numbers, keywords), escaped as text, never HTML.
  No editor library: CodeMirror 6 needs bundling, which breaks the no-build rule, and a vendored
  CodeMirror 5 is far more code than these short scripts need.
- **Syntax check.** `new Function(code)` compiles the text without calling it, so a syntax
  error is reported and nothing runs. The browser's line number is offset by the wrapper and
  corrected. KubeJS runs scripts on Rhino, which accepts less modern JavaScript than a browser;
  lessons stay with `let`/`const`, arrow functions, `for` loops and template-free strings, which
  Rhino in KubeJS 7 accepts.
- **Zip.** A small store-only (uncompressed) zip writer with CRC-32 in `site/zip.js`: about 80
  lines, no dependency. The files are a few KB, so compression doesn't matter.
- **Textures.** Lesson 3's 16×16 PNG is committed under `site/lessons/assets/` (shown on the
  page) and also embedded in `lessons.js` as base64, so the zip is built with no request at all
  and works offline. A test checks the two copies are the same bytes.
- **Pixel painter.** A 16×16 `<canvas>` grid drawn large; pointer events paint cells. The
  painting is stored as 256 RGBA values and turned into a PNG with `canvas.toBlob` for the zip.
  Lesson 7 offers a short list of vanilla items and blocks with their texture paths (for
  example `item/diamond`, `block/dirt`); the builder checks each path against Minecraft
  1.21.1's own textures. The new look shows after F3+T or a game restart. Choosing an item shows
  its saved painting (or a blank grid); "Clear" forgets it. Lesson 7's code part is a short
  server script with a list of item names; when he joins a world it gives him one of each. The
  starter list holds one item, and the lesson asks him to add the ones he repainted, so the
  lesson teaches an idea (a list) and he can see his work straight away. "Download" adds every
  kept painting (see open question 3).
- **Share links.** `JSON.stringify({ v: 1, lesson, code, texture, painting })` (`texture` and
  `painting` only on lesson 7), compressed with the browser's built-in
  `CompressionStream('deflate-raw')`, then base64url, put after `#s=` in a link to the lesson
  page. Opening reverses it. The fragment never reaches the server. Two limits: the data after
  `#s=` (the *link limit*, open question 1) and the decompressed text (the *code limit*: 64,000
  characters of JSON, read from the stream and abandoned once over, so a small link can't inflate
  into megabytes). A painting must be 256 entries, each `null` or `#rrggbb`/`#rrggbbaa`, and
  `texture` one of the lesson's choices. The page always asks before loading; yes replaces the
  editor and saved code (and that choice's saved painting), and `history.replaceState` then drops
  the `#s=` part. If `navigator.clipboard.writeText` fails, the link is shown selected in a box.
- **Mob drops.** KubeJS's 1.21 loot API is poorly documented. The lesson uses whichever of
  KubeJS's loot-table event or `EntityEvents.death` plus spawning an item the builder can
  confirm in the 2101.7.x source; the spec states only what the learner sees.
- **Storage.** `localStorage`, every access wrapped in `try/catch`, keys
  `mml:done:<n>`, `mml:code:<n>`, `mml:paint:<texture>` and `mml:name`. If storage is blocked,
  everything works for the visit and a note says nothing will be kept. The same lesson open in
  two windows: the last save wins. That's accepted; it's one learner on one computer.
- **Rhino check.** The syntax check compiles with the browser, then scans the tokenizer's
  output (so strings and comments are skipped) for backticks, `class`, `async`, `await` and `?.`
  and warns with the line. Destructuring and other forms aren't detected; the lessons avoid them
  and the in-game error report covers the rest.
- **Tests.** Node's built-in test runner (`node --test`), no dependencies: the zip writer
  (output unzips with the right paths and bytes), the syntax checker (error and line), lesson
  data (every lesson has every part, paths under `kubejs/`), share-link encode/decode (round
  trip, broken and oversize links refused, HTML kept as text), the tokenizer, PNG output of the
  painter, and a static check that no file in `site/` references another host. In-game behaviour can't be tested in CI: it is the UAT.

## Open questions (the change proceeds on the assumption given)

1. **Share-link size.** How long may a share link be?
   *Assumption:* the data after `#s=` is at most 16,000 characters, which fits every lesson's
   code with room to spare and works in chat apps and email.
2. **Sharing a painting.** Should lesson 7's share link carry the painting too?
   *Assumption:* yes, the current choice's painting; 256 pixels compress to well under the limit.
3. **Which paintings go in the download.** Lesson 7 keeps a painting per choice.
   *Assumption:* "Download" adds every kept painting, so his whole repainted set goes into the
   game at once; a choice he never painted adds nothing.
4. **Laptop size.** What screen should pages be checked at?
   *Assumption:* readable with no sideways scrolling at 1024 pixels wide, with body text at least
   16 pixels high (the "Readable on a laptop" requirement uses these numbers).

## Risks

- **KubeJS API drift.** Event and method names differ between KubeJS versions; the KubeJS wiki
  pages for several 1.21 events are still unwritten. Each lesson's code is checked in the game
  (UAT) before the change merges, and the guide pins the version.
