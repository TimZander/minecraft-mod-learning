// Browser bench for the site: drives every page in Chromium and checks what unit tests can't
// (rendering, the editor, Download, Share, share links, the painter, blocked storage, the
// 1024 px layout and the network log). Not part of `npm test`: it needs Playwright and a
// browser. Run: node tests/browser/smoke.mjs   (serves site/ itself on a free port)
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import { readZip, readPng } from '../helpers.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = new URL('../../site/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.json': 'application/json' };

const requested = [];
const server = http.createServer((req, res) => {
  requested.push(req.url);
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(root, url.endsWith('/') ? url + 'index.html' : url);
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port + '/';
const host = new URL(base).host;

// BENCH_BROWSER=<path> runs the bench on another Chromium build.
const browser = await chromium.launch(process.env.BENCH_BROWSER ? { executablePath: process.env.BENCH_BROWSER } : {});
const results = [];
const check = async (name, fn) => {
  try { await fn(); results.push('ok   ' + name); } catch (e) { results.push('FAIL ' + name + ': ' + e.message.split('\n')[0]); }
};

async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 800 }, acceptDownloads: true, ...opts });
  const page = await ctx.newPage();
  page.errors = [];
  page.offHost = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') page.errors.push(m.text()); });
  page.on('request', (r) => { const u = new URL(r.url()); if (!['blob:', 'data:'].includes(u.protocol) && u.host !== host) page.offHost.push(r.url()); });
  return { ctx, page };
}
const dialogs = (page, answers) => {
  const seen = [];
  page.on('dialog', async (d) => { seen.push(d.message()); const a = answers.length ? answers.shift() : false; if (a) await d.accept(); else await d.dismiss(); });
  return seen;
};
async function download(page, label = 'Download') {
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: label, exact: true }).click()]);
  const p = await dl.path();
  return { name: dl.suggestedFilename(), files: readZip(fs.readFileSync(p)) };
}

// The code box runs on CodeMirror (ADR 0026): read and write its code through the instance.
const box = (page) => ({
  inputValue: () => page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.getValue()),
  fill: (text) => page.evaluate((t) => document.querySelector('.CodeMirror').CodeMirror.setValue(t), text),
  click: () => page.click('.CodeMirror-lines'),
  focused: () => page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.hasFocus()),
});

// Home page
await check('home: setup first, then 10 lessons, greeting, name kept', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'index.html');
  const links = await page.$$eval('.lesson-list a', (as) => as.map((a) => a.textContent.trim()));
  assert.equal(links.length, 11);
  assert.match(links[0], /Set up/);
  assert.equal(await page.textContent('#greeting'), 'Hi there!');
  await page.fill('#name', 'Alex');
  await page.reload();
  assert.equal(await page.textContent('#greeting'), 'Hi, Alex!');
  assert.deepEqual(page.errors, []);
  await ctx.close();
});

// Each lesson renders its parts in order, with no errors, and the code looks ready.
for (let n = 1; n <= 10; n++) {
  await check('lesson ' + n + ': parts in order, code ready, no errors, prev/next', async () => {
    const { ctx, page } = await newPage();
    await page.goto(base + 'lessons/' + n + '.html');
    const heads = await page.$$eval('main section > h2', (hs) => hs.map((h) => h.textContent));
    assert.deepEqual(heads.map((h) => h.replace('New idea', 'New ideas').replace('ideass', 'ideas')), ['Goal', 'New ideas', 'How it works', 'The code', 'Try it in the game', 'Challenge', ...(n <= 4 || n === 8 ? ['Explore more (extra credit)'] : [])]);
    assert.ok((await page.$$('.idea .scratch')).length >= 1);
    assert.match(await page.textContent('.check-status'), /looks ready/);
    assert.equal(await page.isVisible('.hint'), false);
    await page.getByRole('button', { name: 'Hint', exact: true }).click();
    assert.equal(await page.isVisible('.hint'), true);
    if (n > 1) assert.equal(await page.getAttribute('a[rel=prev]', 'href'), (n - 1) + '.html');
    if (n < 10) assert.equal(await page.getAttribute('a[rel=next]', 'href'), (n + 1) + '.html');
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });
}

await check('editor: typing, Tab indents, colours, edits kept, Start over', async () => {
  const { ctx, page } = await newPage();
  dialogs(page, [true]);
  await page.goto(base + 'lessons/6.html');
  const ta = box(page);
  await ta.click();
  await page.keyboard.press('Control+End');
  await page.keyboard.press('Tab');
  await page.keyboard.type('let count = 5 // how many');
  const v = await ta.inputValue();
  assert.ok(v.endsWith('  let count = 5 // how many'), JSON.stringify(v.slice(-40)));
  const colours = await page.$$eval('.CodeMirror-code span', (ss) => {
    const pick = (t) => getComputedStyle(ss.find((s) => s.textContent === t)).color;
    return [pick('let'), pick('5'), pick('// how many'), pick('count')];
  });
  assert.equal(new Set(colours).size, 4, colours.join(' '));
  assert.equal(await ta.focused(), true, 'Tab stayed in the box');
  await page.reload();
  assert.ok((await ta.inputValue()).includes('let count = 5'));
  await page.getByRole('button', { name: 'Start over', exact: true }).click();
  assert.ok(!(await ta.inputValue()).includes('let count = 5'));
  await page.reload();
  assert.ok(!(await ta.inputValue()).includes('let count = 5'));
  await ctx.close();
});

await check('syntax: missing } names its line; backticks warned', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/8.html');
  const ta = box(page);
  const v = await ta.inputValue();
  // Remove the "  }" that closes the for loop opened on line 4.
  await ta.fill(v.replace('\n  }\n', '\n'));
  await page.waitForTimeout(300);
  assert.match(await page.textContent('.check-status'), /line 4.*never closed/);
  assert.equal(await page.textContent('.error-line .CodeMirror-linenumber'), '4');
  await ta.fill("let a = 1\nlet b = 2\nlet c = 3\nlet m = `hi`\n");
  await page.waitForTimeout(300);
  assert.match(await page.textContent('.check-status'), /Line 4 uses a backtick/);
  await ctx.close();
});

await check('download: lesson 6 zip has script (as typed) and texture; lesson 1 edited message', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/6.html');
  const { name, files } = await download(page);
  assert.equal(name, 'lesson6-make-an-item.zip');
  assert.deepEqual(files.map((f) => f.name), ['kubejs/startup_scripts/lesson6_ruby.js', 'kubejs/assets/kubejs/textures/item/ruby.png']);
  assert.deepEqual(files[1].data, fs.readFileSync(path.join(root, 'lessons/assets/ruby.png')));
  await page.goto(base + 'lessons/1.html');
  const ta = box(page);
  await ta.fill((await ta.inputValue()).replace("'Hello! Your mods are working.'", "'Welcome back, '"));
  const z = await download(page);
  assert.match(z.files[0].data.toString(), /Welcome back, /);
  await ctx.close();
});

await check('setup: the test mod download holds only the working hello script', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'setup.html');
  const { name, files } = await download(page, 'Download the test mod');
  assert.equal(name, 'test-mod.zip');
  assert.deepEqual(files.map((f) => f.name), ['kubejs/server_scripts/lesson1_hello.js']);
  assert.match(files[0].data.toString(), /event\.player\.tell\('Hello! Your mods are working\.'\)/);
  assert.deepEqual(page.errors, []);
  await ctx.close();
});

await check('download with a mistake: warns, Cancel stops, OK downloads', async () => {
  const { ctx, page } = await newPage();
  const seen = dialogs(page, [false, true]);
  await page.goto(base + 'lessons/1.html');
  const ta = box(page);
  await ta.fill((await ta.inputValue()).replace('})', ')'));
  let got = false;
  page.once('download', () => { got = true; });
  await page.getByRole('button', { name: 'Download', exact: true }).click();
  await page.waitForTimeout(300);
  assert.equal(got, false);
  assert.match(seen[0], /Download anyway/);
  await download(page);
  await ctx.close();
});

await check('download works offline once the page is loaded', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/5.html');
  await ctx.setOffline(true);
  const { files } = await download(page);
  assert.equal(files[0].name, 'kubejs/server_scripts/lesson5_recipe.js');
  await ctx.close();
});

let shareLink = null;
await check('share: copies a link; opening it asks, loads, and drops #s=', async () => {
  const { ctx, page } = await newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
  await page.goto(base + 'lessons/7.html');
  const ta = box(page);
  await ta.fill("// friend's wand\nItemEvents.rightClicked('minecraft:blaze_rod', event => {\n  // hi\n  event.player.tell('<img src=x onerror=alert(1)>')\n})\n");
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await page.waitForSelector('.share-out .note');
  assert.match(await page.textContent('.share-out'), /copied/i);
  shareLink = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(shareLink, /\/lessons\/7\.html#s=[A-Za-z0-9_-]+$/);
  await ctx.close();

  const r = await newPage();
  const seen = dialogs(r.page, [true]);
  await r.page.goto(base + 'lessons/7.html');
  await box(r.page).fill('// my own version\n');
  const before = requested.length;
  await r.page.goto(shareLink);
  await r.page.waitForSelector('.banners .note.good');
  assert.match(seen[0], /Load the shared version/);
  assert.match(await r.page.textContent('.banners'), /people you trust/);
  assert.match(await box(r.page).inputValue(), /onerror=alert\(1\)/);
  assert.equal(await r.page.$$eval('img', (i) => i.length), 0, 'no <img> from the shared code');
  assert.equal(new URL(r.page.url()).hash, '');
  assert.ok(requested.slice(before).every((u) => !u.includes('s=')), 'the server never saw the shared data');
  await r.page.reload();
  assert.equal(seen.length, 1, 'reload does not ask again');
  assert.match(await box(r.page).inputValue(), /blaze_rod/, 'loaded code is saved');
  assert.deepEqual(r.page.errors, []);
  await r.ctx.close();
});

await check('share link declined: own edits stay', async () => {
  const { ctx, page } = await newPage();
  dialogs(page, [false]);
  await page.goto(base + 'lessons/7.html');
  await box(page).fill('// my own version\n');
  await page.goto(shareLink);
  await page.waitForSelector('text=your own version stays');
  assert.equal(await box(page).inputValue(), '// my own version\n');
  await page.reload();
  assert.equal(await box(page).inputValue(), '// my own version\n');
  await ctx.close();
});

await check('share: clipboard refused shows the link to copy by hand', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/5.html');
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('denied')); });
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await page.waitForSelector('.share-link');
  assert.match(await page.inputValue('.share-link'), /#s=/);
  assert.equal(await page.evaluate(() => document.activeElement.className), 'share-link');
  await ctx.close();
});

// Attack links: each must be refused or shown harmlessly, with no dialog and the editor unchanged.
const enc = (o) => Buffer.from(zlib.deflateRawSync(JSON.stringify(o))).toString('base64url');
const attacks = {
  'cut-off link': () => shareLink.slice(0, shareLink.length - 40),
  'broken base64': () => base + 'lessons/7.html#s=%%%not-base64!!',
  'wrong lesson': () => shareLink.replace('/7.html', '/5.html'),
  'huge payload (zip bomb)': () => base + 'lessons/7.html#s=' + enc({ v: 1, lesson: 4, code: 'a'.repeat(3000000) }),
  'over-long link': () => base + 'lessons/7.html#s=' + 'A'.repeat(16001),
  'script in the hash': () => base + 'lessons/7.html#s=<script>alert(1)</script>',
  'bad painting colour': () => base + 'lessons/10.html#s=' + enc({ v: 1, lesson: 7, code: 'x', texture: 'item/diamond', painting: new Array(256).fill('#fff"/><img src=x onerror=alert(1)>') }),
  'path in texture': () => base + 'lessons/10.html#s=' + enc({ v: 1, lesson: 7, code: 'x', texture: '../../../../evil', painting: new Array(256).fill('#ff0000') }),
};
for (const [name, make] of Object.entries(attacks)) {
  await check('attack link refused: ' + name, async () => {
    const { ctx, page } = await newPage();
    const seen = dialogs(page, [true]);
    const url = make();
    const lessonPath = url.includes('/10.html') ? 'lessons/10.html' : url.includes('/5.html') ? 'lessons/5.html' : 'lessons/7.html';
    await page.goto(base + lessonPath);
    const before = await box(page).inputValue();
    await page.goto(url);
    await page.waitForSelector("text=This share link didn't work", { timeout: 5000 });
    assert.deepEqual(seen, [], 'no question asked');
    assert.equal(await box(page).inputValue(), before);
    assert.equal(new URL(page.url()).hash, '');
    assert.equal(await page.$$eval('img', (i) => i.length), 0);
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });
}

await check('painter: paint, switch, come back, clear (with confirm), download holds kept paintings', async () => {
  const { ctx, page } = await newPage();
  dialogs(page, [false, true]);
  await page.goto(base + 'lessons/10.html');
  assert.equal(await page.textContent('.painter-title'), 'Diamond');
  await page.locator('canvas.painter-grid').scrollIntoViewIfNeeded();
  const box = await page.locator('canvas.painter-grid').boundingBox();
  const cell = box.width / 16;
  const at = (x, y) => [box.x + (x + 0.5) * cell, box.y + (y + 0.5) * cell];
  // Pick red and drag across three cells.
  await page.click('.swatch[aria-label="Colour #d01c32"]');
  await page.mouse.move(...at(2, 2));
  await page.mouse.down();
  await page.mouse.move(...at(3, 2));
  await page.mouse.move(...at(4, 2));
  await page.mouse.up();
  const px = await page.evaluate(() => JSON.parse(localStorage.getItem('mml:paint:item/diamond')));
  assert.deepEqual([px[34], px[35], px[36], px[37]], ['#d01c32', '#d01c32', '#d01c32', null]);
  // Dirt: paint one cell; apple: paint then erase (not kept).
  await page.selectOption('.painter-pick select', 'block/dirt');
  assert.equal(await page.evaluate(() => localStorage.getItem('mml:paint:block/dirt')), null);
  await page.mouse.click(...at(0, 0));
  await page.selectOption('.painter-pick select', 'item/apple');
  await page.mouse.click(...at(5, 5));
  await page.getByRole('button', { name: 'Eraser', exact: true }).click();
  await page.mouse.click(...at(5, 5));
  assert.equal(await page.evaluate(() => localStorage.getItem('mml:paint:item/apple')), null);
  await page.selectOption('.painter-pick select', 'item/diamond');
  await page.reload();
  assert.equal(await page.textContent('.painter-title'), 'Diamond', 'opens on the last choice');
  const { files } = await download(page);
  assert.deepEqual(files.map((f) => f.name).sort(), [
    'kubejs/assets/minecraft/textures/block/dirt.png',
    'kubejs/assets/minecraft/textures/item/diamond.png',
    'kubejs/server_scripts/lesson10_repaint.js',
  ]);
  const png = readPng(files.find((f) => f.name.endsWith('diamond.png')).data);
  assert.equal(png.width, 16);
  assert.deepEqual(png.pixels[34], [208, 28, 50, 255]);
  // Clear: first Cancel keeps it, then OK clears it.
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  assert.notEqual(await page.evaluate(() => localStorage.getItem('mml:paint:item/diamond')), null);
  await page.getByRole('button', { name: 'Clear', exact: true }).click();
  assert.equal(await page.evaluate(() => localStorage.getItem('mml:paint:item/diamond')), null);
  assert.deepEqual(page.errors, []);
  await ctx.close();
});

await check('painter share: link carries the choice and painting', async () => {
  const { ctx, page } = await newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
  await page.goto(base + 'lessons/10.html');
  await page.selectOption('.painter-pick select', 'block/sand');
  await page.locator('canvas.painter-grid').scrollIntoViewIfNeeded();
  const box = await page.locator('canvas.painter-grid').boundingBox();
  await page.mouse.click(box.x + 5, box.y + 5);
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await page.waitForSelector('.share-out .note');
  const link = await page.evaluate(() => navigator.clipboard.readText());
  await ctx.close();
  const r = await newPage();
  dialogs(r.page, [true]);
  await r.page.goto(link);
  await r.page.waitForSelector('.banners .note.good');
  assert.equal(await r.page.textContent('.painter-title'), 'Sand');
  const p = await r.page.evaluate(() => JSON.parse(localStorage.getItem('mml:paint:block/sand')));
  assert.equal(p[0], '#d01c32');
  await r.ctx.close();
});

await check('storage blocked: lessons still work, note says nothing is kept', async () => {
  const { ctx, page } = await newPage();
  await ctx.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  await page.goto(base + 'lessons/1.html');
  assert.match(await page.textContent('.banners'), /isn't letting the site save/);
  await page.getByRole('button', { name: 'Mark as done', exact: true }).click();
  await download(page);
  await page.goto(base + 'index.html');
  assert.match(await page.textContent('main'), /isn't letting the site save/);
  await page.goto(base + 'lessons/10.html');
  await page.locator('canvas.painter-grid').scrollIntoViewIfNeeded();
  const box = await page.locator('canvas.painter-grid').boundingBox();
  await page.mouse.click(box.x + 5, box.y + 5);
  const { files } = await download(page);
  assert.equal(files.length, 2, 'painting kept in memory for this visit');
  assert.deepEqual(page.errors, []);
  await ctx.close();
});

await check('done marks show on the home page', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/1.html');
  await page.getByRole('button', { name: 'Mark as done', exact: true }).click();
  await page.goto(base + 'index.html');
  assert.match(await page.textContent('[data-lesson-item="1"]'), /done/);
  assert.doesNotMatch(await page.textContent('[data-lesson-item="2"]'), /done/);
  await ctx.close();
});

await check('painter: 16+ colours, colour picker, Fill all, eraser shows the checkerboard; reopens on last choice', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/10.html');
  assert.ok((await page.$$('.swatch')).length >= 16);
  await page.selectOption('.painter-pick select', 'block/stone');
  await page.locator('input[type=color]').fill('#123456');
  await page.getByRole('button', { name: 'Fill all', exact: true }).click();
  const p = await page.evaluate(() => JSON.parse(localStorage.getItem('mml:paint:block/stone')));
  assert.ok(p.every((c) => c === '#123456'), 'fill uses the picked colour');
  await page.getByRole('button', { name: 'Eraser', exact: true }).click();
  await page.locator('canvas.painter-grid').scrollIntoViewIfNeeded();
  const box = await page.locator('canvas.painter-grid').boundingBox();
  await page.mouse.click(box.x + box.width / 32, box.y + box.height / 32);
  const px = await page.evaluate(() => {
    const c = document.querySelector('canvas.painter-grid').getContext('2d');
    const a = c.getImageData(2, 2, 1, 1).data;
    const b = c.getImageData(12, 2, 1, 1).data;
    const d = c.getImageData(22 + 2, 2, 1, 1).data;
    return [Array.from(a), Array.from(b), Array.from(d)];
  });
  assert.deepEqual(px[0].slice(0, 3), [255, 255, 255], 'checkerboard light square');
  assert.deepEqual(px[1].slice(0, 3), [216, 216, 216], 'checkerboard dark square');
  assert.deepEqual(px[2].slice(0, 3), [0x12, 0x34, 0x56], 'the next cell keeps its colour');
  await page.reload();
  assert.equal(await page.textContent('.painter-title'), 'Stone', 'reopens on the last choice');
  await ctx.close();
});

await check('editor: Escape then Tab leaves the box, with no indent', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/1.html');
  const ta = box(page);
  const before = await ta.inputValue();
  await ta.click();
  await page.keyboard.press('Escape');
  await page.keyboard.press('Tab');
  assert.equal(await ta.inputValue(), before);
  assert.equal(await ta.focused(), false);
  await ctx.close();
});

await check('done mark can be undone', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/5.html');
  await page.getByRole('button', { name: 'Mark as done', exact: true }).click();
  await page.locator('.done-btn').click();
  await page.goto(base + 'index.html');
  assert.doesNotMatch(await page.textContent('[data-lesson-item="2"]'), /done/);
  await ctx.close();
});

await check('share: a too-big mod copies no link and says so', async () => {
  const { ctx, page } = await newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
  await page.goto(base + 'lessons/5.html');
  await page.evaluate(() => navigator.clipboard.writeText('unchanged'));
  await box(page).fill(await page.evaluate(() => {
    const a = new Uint8Array(18000); crypto.getRandomValues(a); return btoa(String.fromCharCode.apply(null, a));
  }));
  await page.getByRole('button', { name: 'Share', exact: true }).click();
  await page.waitForSelector('.share-out .note');
  assert.match(await page.textContent('.share-out'), /too big to share/);
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), 'unchanged');
  await ctx.close();
});

await check('attack link refused: a painting on a lesson without a painter', async () => {
  const { ctx, page } = await newPage();
  const seen = dialogs(page, [true]);
  const painting = new Array(256).fill('#ff0000');
  await page.goto(base + 'lessons/7.html');
  const before = await box(page).inputValue();
  await page.goto(base + 'lessons/7.html#s=' + enc({ v: 1, lesson: 4, code: 'x', texture: 'item/diamond', painting }));
  await page.waitForSelector("text=This share link didn't work", { timeout: 5000 });
  assert.deepEqual(seen, []);
  assert.equal(await box(page).inputValue(), before);
  await ctx.close();
});

// Bench: 1024 px wide, no sideways scroll, body text at least 16 px. And no other hosts.
const bench = [];
await check('every page at 1024 px: no sideways scroll, text >= 16 px, own host only', async () => {
  const pages = ['index.html', 'setup.html', 'review.html', 'concepts.html', ...[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((n) => 'lessons/' + n + '.html')];
  const { ctx, page } = await newPage();
  for (const p of pages) {
    await page.goto(base + p);
    await page.waitForLoadState('networkidle');
    const m = await page.evaluate(() => ({
      scroll: document.documentElement.scrollWidth,
      width: document.documentElement.clientWidth,
      font: Math.min(...[...document.querySelectorAll('main p, main li')].map((e) => parseFloat(getComputedStyle(e).fontSize))),
    }));
    bench.push(p + ': scrollWidth ' + m.scroll + ' / ' + m.width + ' px, smallest body text ' + m.font + ' px');
    assert.ok(m.scroll <= m.width, p + ' scrolls sideways');
    assert.ok(m.font >= 16, p + ' text ' + m.font);
  }
  assert.deepEqual(page.offHost, []);
  await ctx.close();
});

// Send to game (ADR 0016): the folder picker is replaced by a fake folder tree kept in
// localStorage, with the same handle methods the site uses. The browser's own private storage
// would be closer, but Chromium in CI crashes when a page reads one of its handles back from
// IndexedDB, so a fake handle is saved there as a marker string and turned back into a handle
// when read. Each page's picker returns the folder named by window.__pick.
const STUB = () => {
  const K = 'fakefs:';
  const dirKey = (p) => K + 'd:' + p;
  const fileKey = (p) => K + 'f:' + p;
  const isDir = (p) => localStorage.getItem(dirKey(p)) !== null;
  const mkdir = (p) => {
    const parts = p.split('/');
    for (let i = 1; i <= parts.length; i++) localStorage.setItem(dirKey(parts.slice(0, i).join('/')), '1');
  };
  const children = (p) => {
    const out = new Map();
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      for (const [pre, kind] of [[K + 'd:', 'directory'], [K + 'f:', 'file']]) {
        if (k.startsWith(pre + p + '/')) {
          const rest = k.slice((pre + p + '/').length);
          if (!rest.includes('/')) out.set(rest, kind);
        }
      }
    }
    return out;
  };
  const enc = (d) => (typeof d === 'string' ? 's:' + d : 'b:' + Array.from(d).join(','));
  function dir(p) {
    return {
      kind: 'directory',
      name: p.split('/').pop(),
      __fake: p,
      async *entries() {
        if (!isDir(p)) throw new DOMException('gone', 'NotFoundError');
        for (const [n, kind] of children(p)) yield [n, kind === 'directory' ? dir(p + '/' + n) : { kind: 'file', name: n }];
      },
      async getDirectoryHandle(n, o) {
        if (!isDir(p)) throw new DOMException('gone', 'NotFoundError');
        const c = p + '/' + n;
        if (!isDir(c)) { if (!o || !o.create) throw new DOMException('no', 'NotFoundError'); mkdir(c); }
        return dir(c);
      },
      async getFileHandle(n) {
        if (!isDir(p)) throw new DOMException('gone', 'NotFoundError');
        const c = p + '/' + n;
        return { kind: 'file', name: n, createWritable: async () => ({ write: async (d) => { localStorage.setItem(fileKey(c), enc(d)); }, close: async () => {} }) };
      },
    };
  }
  window.showDirectoryPicker = async () => {
    if (window.__pick === 'cancel') throw new DOMException('aborted', 'AbortError');
    mkdir(window.__pick);
    return dir(window.__pick);
  };
  const put = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (v, k) { return put.call(this, v && v.__fake ? 'fakefs:' + v.__fake : v, k); };
  const get = IDBObjectStore.prototype.get;
  const result = Object.getOwnPropertyDescriptor(IDBRequest.prototype, 'result').get;
  IDBObjectStore.prototype.get = function (k) {
    const req = get.call(this, k);
    Object.defineProperty(req, 'result', { get() { const v = result.call(req); return typeof v === 'string' && v.startsWith('fakefs:') ? dir(v.slice(7)) : v; } });
    return req;
  };
  window.__mkdirs = async (...paths) => { for (const p of paths) mkdir(p); };
  window.__rmdir = async (p) => {
    for (const k of Object.keys(localStorage)) if (k === dirKey(p) || k.startsWith(dirKey(p) + '/') || k.startsWith(fileKey(p) + '/')) localStorage.removeItem(k);
  };
  window.__read = async (p) => {
    const v = localStorage.getItem(fileKey(p));
    if (v === null) throw new Error('no file ' + p);
    return v.startsWith('s:') ? v.slice(2) : v.slice(2).split(',').length;
  };
  window.__list = async (p) => {
    const pre = fileKey(p) + '/';
    return Object.keys(localStorage).filter((k) => k.startsWith(pre)).map((k) => k.slice(pre.length)).sort();
  };
};

async function sendPage(ctx, n, answers) {
  const page = await ctx.newPage();
  page.errors = [];
  page.seen = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('dialog', (d) => {
    page.seen.push(d.message());
    const yes = answers && answers.length ? answers.shift() : true;
    if (yes) d.accept(); else d.dismiss();
  });
  await page.goto(base + (n === 'setup' ? 'setup.html' : 'lessons/' + n + '.html'));
  return page;
}
const sendBtn = (page) => page.getByRole('button', { name: 'Send to game', exact: true });

const ctx = await browser.newContext();
await ctx.addInitScript(STUB);

await check('send: a folder that is not a profile is refused', async () => {
  const page = await sendPage(ctx, 1);
  await page.evaluate(() => window.__mkdirs('Downloads/Pictures'));
  await page.evaluate(() => { window.__pick = 'Downloads'; });
  await sendBtn(page).click();
  await page.getByText('is not a Minecraft profile').waitFor();
  assert.deepEqual(await page.evaluate(() => window.__list('Downloads')), []);
  await page.getByRole('button', { name: 'Use a different folder' }).waitFor();
  await page.close();
});

await check('send: a folder made by Extract All, or kubejs itself, is refused and left alone', async () => {
  const page = await sendPage(ctx, 1);
  await page.evaluate(() => window.__mkdirs('Downloads/lesson1-say-hello/kubejs/server_scripts'));
  for (const pick of ['Downloads/lesson1-say-hello', 'Downloads/lesson1-say-hello/kubejs']) {
    await page.evaluate((x) => { window.__pick = x; }, pick);
    await page.getByRole('button', { name: 'Use a different folder' }).count().then((c) => (c ? page.getByRole('button', { name: 'Use a different folder' }).click() : sendBtn(page).click()));
    await page.locator('.send-out').getByText('pick the folder CurseForge opens').waitFor();
  }
  assert.deepEqual(await page.evaluate(() => window.__list('Downloads')), []);
  await page.close();
});

await check('send: lesson 1 writes its script into a profile folder and says /reload', async () => {
  const page = await sendPage(ctx, 1);
  await page.evaluate(() => window.__mkdirs('Instances/Lessons/mods'));
  await page.evaluate(() => { window.__pick = 'Instances/Lessons'; });
  await sendBtn(page).click();
  await page.getByText('Sent to your game (Lessons): lesson1_hello.js.').waitFor();
  await page.locator('.send-out').getByText('leave the world and join it again').waitFor();
  const text = await page.evaluate(() => window.__read('Instances/Lessons/kubejs/server_scripts/lesson1_hello.js'));
  assert.match(text, /PlayerEvents\.loggedIn/);
  assert.deepEqual(page.errors, []);
  await page.close();
});

await check('send: the file written is exactly the text in the box', async () => {
  const page = await sendPage(ctx, 1);
  const ta = box(page);
  await ta.fill((await ta.inputValue()).replace('Hello! Your mods are working.', 'Welcome back, builder!'));
  const typed = await ta.inputValue();
  await sendBtn(page).click();
  await page.getByText('Sent to your game (Lessons): lesson1_hello.js.').waitFor();
  assert.equal(await page.evaluate(() => window.__read('Instances/Lessons/kubejs/server_scripts/lesson1_hello.js')), typed);
  await page.close();
});

await check('send with a mistake: warns, Cancel writes nothing, OK sends', async () => {
  const page = await sendPage(ctx, 7, [false, true]);
  const ta = box(page);
  await ta.fill((await ta.inputValue()).replace('})', ')'));
  const typed = await ta.inputValue();
  await sendBtn(page).click();
  await page.waitForTimeout(300);
  assert.match(page.seen[0], /Send anyway/);
  assert.deepEqual((await page.evaluate(() => window.__list('Instances/Lessons'))).filter((f) => f.includes('lesson7')), []);
  await sendBtn(page).click();
  await page.getByText('Sent to your game (Lessons): lesson7_wand.js.').waitFor();
  assert.equal(await page.evaluate(() => window.__read('Instances/Lessons/kubejs/server_scripts/lesson7_wand.js')), typed);
  await page.close();
});

await check('send: the folder is remembered: lesson 6 sends with no picker, says restart', async () => {
  const page = await sendPage(ctx, 6);
  await page.evaluate(() => { window.__pick = 'cancel'; });
  await sendBtn(page).click();
  await page.getByText('Sent to your game (Lessons): lesson6_ruby.js, ruby.png.').waitFor();
  await page.locator('.send-out').getByText('Restart Minecraft').waitFor();
  const size = await page.evaluate(() => window.__read('Instances/Lessons/kubejs/assets/kubejs/textures/item/ruby.png'));
  assert.equal(size, fs.statSync(root + 'lessons/assets/ruby.png').size);
  await page.close();
});

await check('send: lesson 10 sends script and painting to a different folder, says F3+T', async () => {
  const page = await sendPage(ctx, 10);
  await page.evaluate(() => window.__mkdirs('Other/mods'));
  await page.evaluate(() => { window.__pick = 'Other'; });
  await page.locator('canvas').first().scrollIntoViewIfNeeded();
  const box = await page.locator('canvas').first().boundingBox();
  await page.mouse.click(box.x + 5, box.y + 5);
  await sendBtn(page).click();
  await page.getByText('Sent to your game (Lessons)').waitFor();
  await page.getByRole('button', { name: 'Use a different folder' }).click();
  await page.getByText('Sent to your game (Other)').waitFor();
  await page.locator('.send-out').getByText('press F3+T').waitFor();
  const text = await page.evaluate(() => window.__read('Other/kubejs/server_scripts/lesson10_repaint.js'));
  assert.match(text, /give/);
  const png = await page.evaluate(() => window.__read('Other/kubejs/assets/minecraft/textures/item/diamond.png'));
  assert.ok(png > 0);
  await page.close();
});

await check('send: a saved folder that is gone is reported and forgotten; the next press asks again', async () => {
  const c5 = await browser.newContext();
  await c5.addInitScript(STUB);
  const page = await sendPage(c5, 1);
  await page.evaluate(() => window.__mkdirs('Gone/mods', 'New/mods'));
  await page.evaluate(() => { window.__pick = 'Gone'; });
  await sendBtn(page).click();
  await page.getByText('Sent to your game (Gone)').waitFor();
  await page.evaluate(() => window.__rmdir('Gone'));
  await page.evaluate(() => { window.__pick = 'New'; });
  const before = page.seen.length;
  await sendBtn(page).click();
  await page.locator('.send-out').getByText("can't be used").waitFor();
  await page.getByRole('button', { name: 'Use a different folder' }).waitFor();
  await sendBtn(page).click();
  await page.getByText('Sent to your game (New)').waitFor();
  assert.ok(page.seen.slice(before).some((m) => /pick your Minecraft profile folder/.test(m)), 'asked for the folder again');
  await c5.close();
});

await check('send: cancelling the picker changes nothing', async () => {
  const c2 = await browser.newContext();
  await c2.addInitScript(STUB);
  const page = await sendPage(c2, 2);
  await page.evaluate(() => { window.__pick = 'cancel'; });
  await sendBtn(page).click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.send-out').innerText(), '');
  await c2.close();
});

await check('send: browsers without the folder API show only Download', async () => {
  const c3 = await browser.newContext();
  await c3.addInitScript(() => { delete window.showDirectoryPicker; });
  const page = await sendPage(c3, 1);
  assert.equal(await sendBtn(page).count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Download', exact: true }).count(), 1);
  await c3.close();
});

await check('send: the setup guide sends the test mod, and lesson 1 then reuses the folder', async () => {
  const c4 = await browser.newContext();
  await c4.addInitScript(STUB);
  const page = await sendPage(c4, 'setup');
  await page.evaluate(() => window.__mkdirs('P/mods'));
  await page.evaluate(() => { window.__pick = 'P'; });
  await sendBtn(page).click();
  await page.getByText('Sent to your game (P): lesson1_hello.js.').waitFor();
  assert.match(await page.evaluate(() => window.__read('P/kubejs/server_scripts/lesson1_hello.js')), /Your mods are working/);
  const l1 = await sendPage(c4, 1);
  await l1.evaluate(() => { window.__pick = 'cancel'; });
  await sendBtn(l1).click();
  await l1.getByText('Sent to your game (P): lesson1_hello.js.').waitFor();
  await c4.close();
});

// ---------- keep-work-safe ----------

// work-backup: "The site asks the browser to keep its data". The stub records, at each
// persist() call, the code saved for lesson 3 then, to show the save came first.
const PERSIST_STUB = (mode) => {
  window.__persist = [];
  const s = {
    persisted: () => Promise.resolve(mode === 'granted'),
    persist: () => {
      window.__persist.push(localStorage.getItem('mml:code:3'));
      return mode === 'never' ? new Promise(() => {}) : Promise.resolve(false);
    },
  };
  Object.defineProperty(Navigator.prototype, 'storage', { configurable: true, get: () => (mode === 'missing' ? undefined : s) });
};
for (const mode of ['refused', 'never', 'granted', 'missing']) {
  await check('persist (' + mode + '): first edit is saved first; asked at most once; no errors', async () => {
    const { ctx, page } = await newPage();
    await ctx.addInitScript(PERSIST_STUB, mode);
    await page.goto(base + 'lessons/3.html');
    const ta = box(page);
    await ta.click();
    await page.keyboard.type('// one');
    await page.keyboard.type(' two');
    await page.waitForTimeout(100);
    const saved = await page.evaluate(() => localStorage.getItem('mml:code:3'));
    assert.match(saved, /one two/);
    const calls = await page.evaluate(() => window.__persist);
    if (mode === 'granted' || mode === 'missing') assert.deepEqual(calls, []);
    else {
      assert.equal(calls.length, 1, 'asked once');
      assert.notEqual(calls[0], null, 'the edit was saved before asking');
    }
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });
}
await check('persist: only picking a painter choice does not ask', async () => {
  const { ctx, page } = await newPage();
  await ctx.addInitScript(PERSIST_STUB, 'refused');
  await page.goto(base + 'lessons/10.html');
  await page.selectOption('.painter-pick select', 'block/dirt');
  await page.waitForTimeout(100);
  assert.deepEqual(await page.evaluate(() => window.__persist), []);
  await ctx.close();
});

// work-backup: save, load, refuse.
const WORK = {
  'mml:code:1': "PlayerEvents.loggedIn(event => {\n  event.player.tell('Backed up!')\n})\n",
  'mml:code:4': '// my wand\n',
  'mml:done:1': '1',
  'mml:paint:item/diamond': JSON.stringify(Object.assign(new Array(256).fill(null), { 5: '#d01c32' })),
  'mml:name': 'Alex',
};
const setWork = (page, work) => page.evaluate((w) => { for (const [k, v] of Object.entries(w)) localStorage.setItem(k, v); }, work);
let backupPath = null;
await check('backup: the home page says what it holds; Save a backup downloads a dated file', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'index.html');
  assert.match(await page.textContent('main'), /holds your code, done marks, paintings and name/);
  await setWork(page, WORK);
  await page.reload();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a backup', exact: true }).click()]);
  const today = await page.evaluate(() => { const d = new Date(); const p = (x) => String(x).padStart(2, '0'); return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); });
  assert.equal(dl.suggestedFilename(), 'mod-lessons-backup-' + today + '.json');
  backupPath = path.join(fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'bench-')), dl.suggestedFilename());
  await dl.saveAs(backupPath);
  assert.equal(JSON.parse(fs.readFileSync(backupPath, 'utf8')).name, 'Alex');
  assert.deepEqual(page.errors, []);
  await ctx.close();
});

await check('backup: with nothing saved a backup still downloads; too much code makes none and names the lesson', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'index.html');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a backup', exact: true }).click()]);
  const empty = JSON.parse(fs.readFileSync(await dl.path(), 'utf8'));
  assert.deepEqual([empty.code, empty.done, empty.paintings, empty.name], [{}, [], {}, undefined]);
  await page.evaluate(() => { localStorage.setItem('mml:code:1', 'a'.repeat(100000)); localStorage.setItem('mml:code:3', 'c'.repeat(950000)); });
  let downloaded = false;
  page.on('download', () => { downloaded = true; });
  await page.getByRole('button', { name: 'Save a backup', exact: true }).click();
  await page.waitForSelector('.keep-out .note');
  assert.match(await page.textContent('.keep-out'), /too big/);
  assert.match(await page.textContent('.keep-out'), /lesson 3/i);
  await page.waitForTimeout(300);
  assert.equal(downloaded, false);
  await ctx.close();
});

const loadBackup = async (page, file) => {
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.getByRole('button', { name: 'Load a backup', exact: true }).click()]);
  await chooser.setFiles(file);
  await page.waitForSelector('.keep-out .note');
};
await check('backup: loading into an empty browser brings everything back, after a warning', async () => {
  const { ctx, page } = await newPage();
  const seen = dialogs(page, [true]);
  await page.goto(base + 'index.html');
  await loadBackup(page, backupPath);
  assert.match(seen[0], /will be lost/);
  assert.match(await page.textContent('.keep-out'), /loaded/i);
  assert.equal(await page.textContent('#greeting'), 'Hi, Alex!');
  assert.match(await page.textContent('[data-lesson-item="1"]'), /done/);
  await page.goto(base + 'lessons/4.html');
  assert.equal(await box(page).inputValue(), WORK['mml:code:4']);
  assert.equal(await page.evaluate(() => localStorage.getItem('mml:paint:item/diamond')), WORK['mml:paint:item/diamond']);
  await ctx.close();
});
await check('backup: loading replaces newer work; declining changes nothing', async () => {
  const { ctx, page } = await newPage();
  const seen = dialogs(page, [false, true]);
  await page.goto(base + 'index.html');
  await setWork(page, { 'mml:code:5': '// newer\n', 'mml:name': 'Sam' });
  await page.reload();
  await loadBackup(page, backupPath);
  assert.equal(seen.length, 1);
  assert.match(await page.textContent('.keep-out'), /stays/);
  assert.equal(await page.evaluate(() => localStorage.getItem('mml:code:5')), '// newer\n');
  await page.evaluate(() => { document.querySelector('.keep-out').textContent = ''; });
  await loadBackup(page, backupPath);
  assert.equal(await page.evaluate(() => localStorage.getItem('mml:code:5')), null);
  await page.goto(base + 'lessons/5.html');
  const starter = await page.evaluate(async () => (await import('./../lessons/lessons.js')).LESSONS[4].files.find((f) => f.editable).starter);
  assert.equal(await box(page).inputValue(), starter);
  await ctx.close();
});
await check('backup: a lesson open in another tab shows the loaded code', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/4.html');
  await box(page).fill('// old tab\n');
  const home = await ctx.newPage();
  home.on('dialog', (d) => d.accept());
  await home.goto(base + 'index.html');
  await loadBackup(home, backupPath);
  await page.waitForFunction((want) => document.querySelector('.CodeMirror')?.CodeMirror?.getValue() === want, WORK['mml:code:4']);
  await box(page).click();
  await page.keyboard.press('Control+End');
  await page.keyboard.type('x');
  assert.equal(await page.evaluate(() => localStorage.getItem('mml:code:4')), WORK['mml:code:4'] + 'x');
  await ctx.close();
});
const tmpFile = (name, text) => { const p = path.join(fs.mkdtempSync(path.join(process.env.TMPDIR || '/tmp', 'bench-')), name); fs.writeFileSync(p, text); return p; };
for (const [name, text] of [
  ['a text file', 'hello, this is not a backup'],
  ['lesson 99', JSON.stringify({ kind: 'mod-lessons-backup', v: 2, code: { 99: 'x' }, done: [], paintings: {} })],
  ['a painting of 255 cells', JSON.stringify({ kind: 'mod-lessons-backup', v: 2, code: {}, done: [], paintings: { 'item/diamond': new Array(255).fill('#ff0000') } })],
]) {
  await check('backup refused: ' + name + ', with no question and no change', async () => {
    const { ctx, page } = await newPage();
    const seen = dialogs(page, [true]);
    await page.goto(base + 'index.html');
    await setWork(page, { 'mml:code:2': '// mine\n' });
    await loadBackup(page, tmpFile('x.json', text));
    assert.match(await page.textContent('.keep-out'), /isn't a backup/);
    assert.deepEqual(seen, []);
    assert.equal(await page.evaluate(() => localStorage.getItem('mml:code:2')), '// mine\n');
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });
}
await check('backup: HTML in code and name stays text', async () => {
  const evil = '<img src=x onerror=alert(1)>';
  const { ctx, page } = await newPage();
  dialogs(page, [true]);
  await page.goto(base + 'index.html');
  await loadBackup(page, tmpFile('evil.json', JSON.stringify({ kind: 'mod-lessons-backup', v: 2, code: { 2: evil }, done: [], paintings: {}, name: evil })));
  assert.equal(await page.textContent('#greeting'), 'Hi, ' + evil + '!');
  await page.goto(base + 'lessons/2.html');
  assert.equal(await box(page).inputValue(), evil);
  assert.equal(await page.$$eval('img', (i) => i.length), 0);
  assert.deepEqual(page.errors, []);
  await ctx.close();
});
await check('backup: blocked storage says it could not be loaded', async () => {
  const { ctx, page } = await newPage();
  dialogs(page, [true]);
  await ctx.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } });
  });
  await page.goto(base + 'index.html');
  await loadBackup(page, backupPath);
  assert.match(await page.textContent('.keep-out'), /couldn't be loaded/);
  assert.deepEqual(page.errors, []);
  await ctx.close();
});

// share-links: review links.
let reviewLink = null;
await check('review: Share for review copies a link; the page says who can read it', async () => {
  const { ctx, page } = await newPage({ permissions: ['clipboard-read', 'clipboard-write'] });
  await page.goto(base + 'index.html');
  assert.match(await page.textContent('main'), /Anyone with the link can read your code/);
  await setWork(page, { 'mml:code:1': '// student one\n', 'mml:code:3': '// my item\n', 'mml:done:1': '1', 'mml:name': 'Alex' });
  await page.reload();
  await page.getByRole('button', { name: 'Share for review', exact: true }).click();
  await page.waitForSelector('.keep-out .note');
  assert.match(await page.textContent('.keep-out'), /copied/i);
  reviewLink = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(reviewLink, /\/review\.html#r=[A-Za-z0-9_-]+$/);
  await ctx.close();
});
await check('review: clipboard refused shows the link to copy by hand', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'index.html');
  await setWork(page, { 'mml:code:1': '// x\n' });
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('denied')); });
  await page.getByRole('button', { name: 'Share for review', exact: true }).click();
  await page.waitForSelector('.share-link');
  assert.match(await page.inputValue('.share-link'), /review\.html#r=/);
  assert.equal(await page.evaluate(() => document.activeElement.className), 'share-link');
  await ctx.close();
});
await check('review: nothing changed, or too big, makes no link and says so', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'index.html');
  await setWork(page, { 'mml:done:2': '1' });
  await page.getByRole('button', { name: 'Share for review', exact: true }).click();
  await page.waitForSelector('.keep-out .note');
  assert.match(await page.textContent('.keep-out'), /no changed code/);
  await page.evaluate(() => { const a = new Uint8Array(15000); crypto.getRandomValues(a); localStorage.setItem('mml:code:1', [...a].map((b) => b.toString(16).padStart(2, '0')).join('')); });
  await page.getByRole('button', { name: 'Share for review', exact: true }).click();
  await page.waitForFunction(() => /too big/.test(document.querySelector('.keep-out').textContent));
  assert.match(await page.textContent('.keep-out'), /its own page/);
  assert.equal(await page.$$eval('.share-link', (x) => x.length), 0);
  await ctx.close();
});
const reviewOf = (page) => page.$$eval('article.review-lesson', (as) => as.map((a) => ({
  n: a.dataset.lesson, done: !!a.querySelector('.done-mark'), code: a.querySelector('pre.review-code')?.textContent ?? null,
})));
await check('review page: lessons in order, done marks, read-only code; nothing saved changes; reload works', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'index.html');
  await setWork(page, { 'mml:code:3': '// parent code\n', 'mml:name': 'Dad' });
  const snapshot = () => page.evaluate(() => JSON.stringify(Object.entries(localStorage).sort()));
  const before = await snapshot();
  const sent = requested.length;
  await page.goto(reviewLink);
  await page.waitForSelector('article.review-lesson');
  const r = await reviewOf(page);
  assert.deepEqual(r.map((x) => x.n), ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10']);
  assert.equal(r[0].done, true);
  assert.equal(r[0].code, '// student one\n');
  assert.equal(r[2].code, '// my item\n');
  assert.equal(r[1].code, null);
  assert.match(await page.textContent('article.review-lesson[data-lesson="2"]'), /Not changed/);
  assert.match(await page.textContent('main'), /changes nothing/);
  assert.doesNotMatch(await page.textContent('main'), /Alex/);
  assert.equal(await page.$$eval('textarea, [contenteditable]', (x) => x.length), 0);
  await page.click('article.review-lesson[data-lesson="3"] pre');
  await page.keyboard.type('zzz');
  assert.equal((await reviewOf(page))[2].code, '// my item\n');
  await page.reload();
  await page.waitForSelector('article.review-lesson');
  assert.equal((await reviewOf(page))[2].code, '// my item\n');
  assert.ok(new URL(page.url()).hash.startsWith('#r='));
  const data = reviewLink.split('#r=')[1];
  assert.ok(requested.slice(sent).every((u) => !u.includes(data.slice(0, 20)) && !u.includes('student') && !u.includes('my%20item')), 'the server never saw the review data');
  assert.equal(await snapshot(), before);
  await page.goto(base + 'lessons/3.html');
  assert.equal(await box(page).inputValue(), '// parent code\n');
  assert.deepEqual(page.errors, []);
  await ctx.close();
});
await check('review page: a second link in the same tab replaces the first', async () => {
  const { ctx, page } = await newPage();
  await page.goto(reviewLink);
  await page.waitForSelector('article.review-lesson');
  await page.goto(base + 'review.html#r=' + enc({ v: 2, kind: 'review', code: { 2: '// second student\n' }, done: [] }));
  await page.waitForFunction(() => document.querySelector('article.review-lesson[data-lesson="2"] pre') !== null);
  const r = await reviewOf(page);
  assert.equal(r[1].code, '// second student\n');
  assert.equal(r[0].code, null);
  assert.equal(r[0].done, false);
  await ctx.close();
});
await check('review page: HTML in code stays text', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'review.html#r=' + enc({ v: 2, kind: 'review', code: { 2: '<img src=x onerror=alert(1)>' }, done: [] }));
  await page.waitForSelector('pre.review-code');
  assert.equal((await reviewOf(page))[1].code, '<img src=x onerror=alert(1)>');
  assert.equal(await page.$$eval('img', (i) => i.length), 0);
  assert.deepEqual(page.errors, []);
  await ctx.close();
});
for (const [name, make, says] of [
  ['cut off', () => reviewLink.slice(0, -30), /didn't work/],
  ['lesson 99', () => base + 'review.html#r=' + enc({ v: 2, kind: 'review', code: { 99: 'x' }, done: [] }), /didn't work/],
  ['a lesson share link', () => base + 'review.html#r=' + shareLink.split('#s=')[1], /didn't work/],
  ['no data', () => base + 'review.html', /Open this page from a review link/],
  ['empty data', () => base + 'review.html#r=', /Open this page from a review link/],
]) {
  await check('review page refused: ' + name, async () => {
    const { ctx, page } = await newPage();
    await page.goto(make());
    await page.waitForFunction((re) => new RegExp(re).test(document.querySelector('main').textContent), says.source);
    assert.equal(await page.$$eval('pre', (x) => x.length), 0);
    assert.deepEqual(page.errors, []);
    await ctx.close();
  });
}

// ---------- hello-command-lessons ----------

// lessons, "Saved work follows its lesson". review.html never moves anything, so it is used to
// put old-numbered work in place before the first page that does.
const seedOld = async (page, work) => {
  await page.goto(base + 'review.html');
  await page.evaluate((w) => { localStorage.clear(); for (const [k, v] of Object.entries(w)) localStorage.setItem(k, v); }, work);
};
await check('renumbering: an old recipe opens as lesson 5, an old done mark shows on lesson 6; not asked to keep data', async () => {
  const { ctx, page } = await newPage();
  await ctx.addInitScript(PERSIST_STUB, 'refused');
  await seedOld(page, { 'mml:code:2': '// my old recipe\n', 'mml:done:3': '1' });
  assert.equal(await page.evaluate(() => localStorage.getItem('mml:numbering')), null, 'the review page moved nothing');
  await page.goto(base + 'index.html');
  assert.deepEqual(await page.evaluate(() => window.__persist), [], 'housekeeping does not ask');
  assert.match(await page.textContent('[data-lesson-item="6"]'), /done/);
  assert.doesNotMatch(await page.textContent('[data-lesson-item="3"]'), /done/);
  await page.goto(base + 'lessons/5.html');
  assert.equal(await box(page).inputValue(), '// my old recipe\n');
  await page.goto(base + 'lessons/2.html');
  assert.match(await box(page).inputValue(), /basicPublicCommand\('hello'/);
  assert.deepEqual(page.errors, []);
  await ctx.close();
});
await check('renumbering: a move that cannot finish keeps the work and says the browser is not saving', async () => {
  const { ctx, page } = await newPage();
  await seedOld(page, { 'mml:numbering-move': JSON.stringify({ 'mml:code:2': '// recipe\n' }), 'mml:code:2': '// recipe\n' });
  await ctx.addInitScript(() => {
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (k === 'mml:code:5') throw new Error('full'); return set.call(this, k, v); };
  });
  await page.goto(base + 'lessons/5.html');
  assert.match(await page.textContent('.banners'), /isn't letting the site save/);
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('mml:numbering-move'))['mml:code:2']), '// recipe\n');
  assert.deepEqual(page.errors, []);
  await ctx.close();
});
await check('old links: an old wand link on lesson 4 points to lesson 7, changes nothing, and following it loads', async () => {
  const { ctx, page } = await newPage();
  dialogs(page, [true]);
  await page.goto(base + 'lessons/4.html');
  const before = await box(page).inputValue();
  await page.goto(base + 'lessons/4.html#s=' + enc({ v: 1, lesson: 4, code: '// old wand\n' }));
  await page.waitForSelector("text=This share link didn't work");
  assert.match(await page.textContent('.banners'), /lesson 7/);
  assert.equal(await box(page).inputValue(), before);
  assert.equal(new URL(page.url()).hash, '');
  const href = await page.getAttribute('.banners a[href*="#s="]', 'href');
  assert.match(href, /^7\.html#s=/);
  await page.click('.banners a[href*="#s="]');
  await page.waitForSelector('.banners .note.good');
  assert.equal(await box(page).inputValue(), '// old wand\n');
  assert.deepEqual(page.errors, []);
  await ctx.close();
});
await check('links: a lesson-8 link pasted on lesson 2 names lesson 8; a lesson-11 link names none', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/2.html#s=' + enc({ v: 2, lesson: 8, code: '// rain\n' }));
  await page.waitForSelector("text=This share link didn't work");
  assert.match(await page.textContent('.banners'), /lesson 8/);
  assert.match(await page.getAttribute('.banners a[href*="#s="]', 'href'), /^8\.html#s=/);
  await page.goto(base + 'lessons/2.html');
  await page.goto(base + 'lessons/2.html#s=' + enc({ v: 2, lesson: 11, code: 'x' }));
  await page.waitForFunction(() => /didn't work/.test(document.querySelector('.banners').textContent) && !/lesson 11/.test(document.querySelector('.banners').textContent));
  assert.equal(await page.$$eval('.banners a[href*="#s="]', (a) => a.length), 0);
  assert.deepEqual(page.errors, []);
  await ctx.close();
});
await check('old links: an old review link shows the recipe under lesson 5', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'review.html#r=' + enc({ v: 1, kind: 'review', code: { 2: '// old recipe\n' }, done: [2] }));
  await page.waitForSelector('pre.review-code');
  const r = await reviewOf(page);
  assert.equal(r[4].code, '// old recipe\n');
  assert.equal(r[4].done, true);
  assert.equal(r[1].code, null);
  await ctx.close();
});
await check('old backups: lessons 2-7 load into 5-10', async () => {
  const { ctx, page } = await newPage();
  dialogs(page, [true]);
  await page.goto(base + 'index.html');
  await loadBackup(page, tmpFile('old.json', JSON.stringify({ kind: 'mod-lessons-backup', v: 1, code: { 2: '// old recipe\n' }, done: [2], paintings: {} })));
  assert.match(await page.textContent('[data-lesson-item="5"]'), /done/);
  await page.goto(base + 'lessons/5.html');
  assert.equal(await box(page).inputValue(), '// old recipe\n');
  await ctx.close();
});

// lessons, "Explore more is extra credit".
await check('explore more: lessons 1-4 and 8 end with it, marked extra credit, with a link to the KubeJS wiki', async () => {
  const { ctx, page } = await newPage();
  for (const n of [1, 2, 3, 4, 8]) {
    await page.goto(base + 'lessons/' + n + '.html');
    const heads = await page.$$eval('main section > h2', (hs) => hs.map((h) => h.textContent));
    assert.equal(heads[heads.length - 1], 'Explore more (extra credit)', 'lesson ' + n);
    assert.equal(await page.getAttribute('section.explore a', 'href'), 'https://kubejs.com');
  }
  await page.goto(base + 'lessons/1.html');
  assert.match(await page.textContent('section.explore'), /health/);
  await page.goto(base + 'lessons/5.html');
  assert.equal(await page.$$eval('section.explore', (x) => x.length), 0);
  await ctx.close();
});

// lessons, "Skipping ahead is his choice".
await check('nudge: lesson 3 before lesson 2 is done asks, links, works; going on is remembered and asks nothing', async () => {
  const { ctx, page } = await newPage();
  await ctx.addInitScript(PERSIST_STUB, 'refused');
  await page.goto(base + 'lessons/3.html');
  assert.match(await page.textContent('.nudge'), /lesson 2/i);
  assert.equal(await page.getAttribute('.nudge a', 'href'), '2.html');
  assert.match(await page.textContent('.check-status'), /looks ready/);
  await page.getByRole('button', { name: 'Go on anyway', exact: true }).click();
  assert.equal(await page.$$eval('.nudge', (x) => x.length), 0);
  assert.deepEqual(await page.evaluate(() => window.__persist), [], 'going on does not ask');
  await page.reload();
  assert.equal(await page.$$eval('.nudge', (x) => x.length), 0);
  await ctx.close();
});
await check('nudge: none on lesson 1, none after the lesson before is done, none with storage blocked', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/1.html');
  assert.equal(await page.$$eval('.nudge', (x) => x.length), 0);
  await page.evaluate(() => localStorage.setItem('mml:done:2', '1'));
  await page.goto(base + 'lessons/3.html');
  assert.equal(await page.$$eval('.nudge', (x) => x.length), 0);
  await ctx.close();
  const b = await newPage();
  await b.ctx.addInitScript(() => { Object.defineProperty(window, 'localStorage', { get() { throw new Error('blocked'); } }); });
  await b.page.goto(base + 'lessons/3.html');
  assert.equal(await b.page.$$eval('.nudge', (x) => x.length), 0);
  await b.ctx.close();
});

// script-editor, "The next step names the command to type".
await check('send: lesson 2 says /reload then /hello, and not to leave the world', async () => {
  const c = await browser.newContext();
  await c.addInitScript(STUB);
  const page = await sendPage(c, 2);
  await page.evaluate(() => window.__mkdirs('H/mods'));
  await page.evaluate(() => { window.__pick = 'H'; });
  await sendBtn(page).click();
  await page.getByText('Sent to your game (H): lesson2_hello.js.').waitFor();
  const out = await page.textContent('.send-out');
  assert.match(out, /\/reload.*\/hello/);
  assert.doesNotMatch(out, /leave the world/);
  await c.close();
});

// ---------- codemirror-editor ----------

// script-editor: "Matching brackets and quote marks are shown", "Brackets pair up the way the
// syntax check reads them", "A bracket or quote mark with no partner is shown as a mistake",
// "Brackets are coloured by how deeply they are nested", "Typing keeps his layout", "The code
// box runs on CodeMirror 5, copied into the site".
const cmAt = (page, code, line, ch) => page.evaluate(([c, l, h]) => {
  const cm = document.querySelector('.CodeMirror').CodeMirror;
  cm.setValue(c);
  cm.focus();
  cm.setCursor({ line: l, ch: h });
}, [code, line, ch]);
const marks = (page) => page.$$eval('.CodeMirror-code .cm-pair, .CodeMirror-code .cm-nopair', (ms) => ms.map((m) => (m.classList.contains('cm-pair') ? 'pair ' : 'nopair ') + m.textContent));
await check('marks: a block marks its { and } and nothing else; arrow keys move the marks', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/1.html');
  await cmAt(page, 'run(() => {\ngo()\n})', 0, 11);
  assert.deepEqual(await marks(page), ['pair {', 'pair }']);
  await page.keyboard.press('ArrowRight');
  assert.deepEqual(await marks(page), []);
  await page.keyboard.press('End');
  assert.deepEqual(await marks(page), ['pair (', 'pair )']);
  assert.deepEqual(page.errors, []);
  await ctx.close();
});
await check("marks: quote marks pair; nothing in a word; before wins", async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/1.html');
  await cmAt(page, "tell('Hi')", 0, 6);
  assert.deepEqual(await marks(page), ["pair '", "pair '"]);
  await cmAt(page, "tell('Hi')", 0, 9);
  assert.deepEqual(await marks(page), ["pair '", "pair '"]);
  await cmAt(page, 'player', 0, 3);
  assert.deepEqual(await marks(page), []);
  await ctx.close();
});
await check('marks: go( just typed is orange with no partner, then pairs with )', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/1.html');
  await cmAt(page, 'go', 0, 2);
  await page.keyboard.type('(');
  assert.deepEqual(await marks(page), ['nopair (']);
  const look = await page.$eval('.cm-nopair', (m) => { const s = getComputedStyle(m); return [s.borderTopColor, s.textDecorationLine]; });
  assert.equal(look[0], 'rgb(255, 169, 77)');
  assert.match(look[1], /underline/);
  await page.keyboard.type(')');
  assert.deepEqual(await marks(page), ['pair (', 'pair )']);
  await ctx.close();
});
await check('marks: a missing inner } pairs the outer ones; selecting or leaving clears the marks', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/1.html');
  await cmAt(page, 'run(() => {\n  if (ok) {\n  go()\n})', 0, 11);
  assert.deepEqual(await marks(page), ['pair {', 'pair }']);
  await page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.setSelection({ line: 0, ch: 0 }, { line: 0, ch: 3 }));
  assert.deepEqual(await marks(page), []);
  await cmAt(page, 'run(() => {\n  if (ok) {\n  go()\n})', 0, 11);
  await page.click('h1');
  assert.deepEqual(await marks(page), []);
  await ctx.close();
});
await check('rainbow: each pair one colour, different from the pair around it; a bracket with no partner none', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/1.html');
  await page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.setValue('run(() => { go([1]) })'));
  const rb = await page.$$eval('.CodeMirror-code [class*="cm-rb-"]', (ss) => ss.map((s) => [s.textContent, /cm-rb-(\d)/.exec(s.className)[1]]));
  assert.deepEqual(rb.map((x) => x[0]).join(''), '((){([])})');
  const d = rb.map((x) => x[1]);
  // ( ( ) { ( [ ] ) } ): pairs 0-9, 1-2, 3-8, 4-7, 5-6
  for (const [a, b] of [[0, 9], [1, 2], [3, 8], [4, 7], [5, 6]]) assert.equal(d[a], d[b]);
  for (const [inner, outer] of [[1, 0], [3, 0], [4, 3], [5, 4]]) assert.notEqual(d[inner], d[outer]);
  const colours = await page.$$eval('.CodeMirror-code [class*="cm-rb-"]', (ss) => ss.map((s) => getComputedStyle(s).color));
  assert.notEqual(colours[0], colours[3]);
  await page.evaluate(() => document.querySelector('.CodeMirror').CodeMirror.setValue('go() }'));
  assert.equal(await page.$$eval('.CodeMirror-code [class*="cm-rb-"]', (ss) => ss.map((s) => s.textContent).join('')), '()');
  await ctx.close();
});
await check('typing: Enter keeps the indent; } never moves the line; Shift-Tab leaves the box', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/1.html');
  await cmAt(page, 'if (a) {\n  go()', 1, 6);
  await page.keyboard.press('Enter');
  await page.keyboard.type('x');
  assert.equal(await box(page).inputValue(), 'if (a) {\n  go()\n  x');
  // After a line ending in {, smart indenting would add an indent; copying the line's adds none.
  await cmAt(page, 'if (a) {', 0, 8);
  await page.keyboard.press('Enter');
  await page.keyboard.type('x');
  assert.equal(await box(page).inputValue(), 'if (a) {\nx');
  await cmAt(page, 'a()\nb()\n', 0, 1);
  await page.keyboard.press('Control+d');
  assert.equal(await box(page).inputValue(), 'a()\nb()\n', 'Ctrl-D deletes nothing');
  await cmAt(page, 'if (a) {\n    ', 1, 4);
  await page.keyboard.type('}');
  assert.equal(await box(page).inputValue(), 'if (a) {\n    }');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await box(page).focused(), false);
  assert.ok(await page.evaluate(() => !!(document.activeElement.compareDocumentPosition(document.querySelector('.CodeMirror')) & Node.DOCUMENT_POSITION_FOLLOWING)), 'the focus moved back, to a control before the box');
  await ctx.close();
});
await check('error mark: stays when the code is replaced with code that has the same mistake line', async () => {
  const { ctx, page } = await newPage();
  dialogs(page, [true]);
  await page.goto(base + 'lessons/1.html');
  await box(page).fill('a()\nb()\nc(\n');
  await page.waitForTimeout(300);
  assert.equal(await page.textContent('.error-line .CodeMirror-linenumber'), '3');
  await box(page).fill('x()\ny()\nz(\n');
  await page.waitForTimeout(300);
  assert.equal(await page.textContent('.error-line .CodeMirror-linenumber'), '3');
  await ctx.close();
});
await check('codemirror: its files come from the site itself', async () => {
  const { ctx, page } = await newPage();
  const sent = requested.length;
  await page.goto(base + 'lessons/1.html');
  await page.waitForSelector('.CodeMirror');
  const mine = requested.slice(sent);
  for (const f of ['codemirror.js', 'javascript.js', 'codemirror.css']) assert.ok(mine.some((u) => u.endsWith('/vendor/codemirror/' + f)), f);
  assert.match(await box(page).inputValue(), /PlayerEvents\.loggedIn/);
  assert.ok((await page.$$('.CodeMirror-linenumber')).length >= 3, 'line numbers');
  assert.deepEqual(page.offHost, []);
  await ctx.close();
});
await check('codemirror missing: the earlier code box, which edits and downloads', async () => {
  const { ctx, page } = await newPage();
  await ctx.route('**/vendor/codemirror/codemirror.js', (r) => r.abort());
  await page.goto(base + 'lessons/1.html');
  const ta = page.locator('textarea.code-input');
  await ta.waitFor();
  assert.match(await ta.inputValue(), /PlayerEvents\.loggedIn/);
  assert.ok((await page.$$('.gutter .ln')).length >= 3, 'line numbers');
  const colours = await page.$$eval('.highlight span', (ss) => new Set(ss.map((x) => getComputedStyle(x).color)).size);
  assert.ok(colours >= 3, 'colours');
  await ta.fill("PlayerEvents.loggedIn(event => {\n  event.player.tell('Plain box')\n})\n");
  const { files } = await download(page);
  assert.match(files[0].data.toString(), /Plain box/);
  await ctx.close();
});

// concept-explanations: "Each idea has a Tell me more".
await check('tell me more: hidden, opens with a longer explanation and example, closes again', async () => {
  const { ctx, page } = await newPage();
  await page.goto(base + 'lessons/8.html');
  const card = page.locator('.idea', { has: page.locator('h3', { hasText: /^Loop$/ }) });
  const more = card.locator('.more');
  assert.equal(await more.isVisible(), false);
  const btn = card.getByRole('button', { name: 'Tell me more' });
  assert.equal(await btn.getAttribute('aria-expanded'), 'false');
  await btn.click();
  assert.equal(await more.isVisible(), true);
  assert.equal(await btn.getAttribute('aria-expanded'), 'true');
  assert.match(await more.textContent(), /loop/i);
  assert.ok((await more.locator('pre code').textContent()).trim().length > 0, 'example code');
  await btn.click();
  assert.equal(await more.isVisible(), false);
  for (let n = 1; n <= 10; n++) {
    await page.goto(base + 'lessons/' + n + '.html');
    const ideas = await page.$$('.idea');
    const buttons = await page.$$('.idea button.tell-more');
    assert.equal(buttons.length, ideas.length, 'lesson ' + n);
  }
  assert.deepEqual(page.errors, []);
  await ctx.close();
});

// concept-explanations: "A Concepts page lists every idea".
await check('concepts: every idea in lesson order, with Scratch block, explanation, example, lesson link; linked from home and lessons', async () => {
  const { LESSONS } = await import('../../site/lessons/lessons.js');
  const { ctx, page } = await newPage();
  await page.goto(base + 'concepts.html');
  const entries = await page.$$eval('.concept', (cs) => cs.map((c) => ({
    name: c.querySelector('h3').textContent,
    scratch: !!c.querySelector('.scratch'),
    more: c.querySelector('.more') && c.querySelector('.more').textContent,
    example: c.querySelector('pre code') && c.querySelector('pre code').textContent,
    href: c.querySelector('a.lesson-link').getAttribute('href'),
  })));
  const want = LESSONS.flatMap((l) => l.ideas.map((i) => ({ name: i.name, n: l.n })));
  assert.deepEqual(entries.map((e) => e.name), want.map((w) => w.name));
  entries.forEach((e, k) => {
    assert.equal(e.href, 'lessons/' + want[k].n + '.html#ideas', e.name);
    assert.ok(e.scratch && e.more && e.example, e.name);
  });
  assert.equal(entries.find((e) => e.name === 'Loop').href, 'lessons/8.html#ideas');
  await page.click('.concept:has(h3:text-is("Loop")) a.lesson-link');
  await page.waitForSelector('section.ideas');
  await page.waitForLoadState('load');
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => ({
    bar: document.querySelector('nav.section-bar').getBoundingClientRect().bottom,
    h: document.querySelector('section.ideas h2').getBoundingClientRect().top,
  }));
  assert.ok(m.h >= m.bar && m.h < 800 / 2, 'ideas heading ' + m.h + ' below the bar at ' + m.bar);
  assert.match(page.url(), /lessons\/8\.html#ideas$/);
  for (const p of ['index.html', ...[1, 5, 10].map((n) => 'lessons/' + n + '.html')]) {
    await page.goto(base + p);
    assert.ok((await page.$$('a[href$="concepts.html"]')).length >= 1, p + ' links to Concepts');
  }
  assert.deepEqual(page.errors, []);
  await ctx.close();
});

// concept-explanations: "Lessons have a section bar", "The section bar fits small windows".
const BAR = ['Goal', 'Ideas', 'How it works', 'Code', 'Try it', 'Challenge'];
await check('section bar: one link per part, stays on top, heading shows below it, address unchanged', async () => {
  const { ctx, page } = await newPage();
  for (const n of [1, 5, 8]) {
    await page.goto(base + 'lessons/' + n + '.html');
    const labels = await page.$$eval('nav.section-bar a', (as) => as.map((a) => a.textContent));
    assert.deepEqual(labels, [...BAR, ...(n === 5 ? [] : ['Explore more'])], 'lesson ' + n);
  }
  await page.goto(base + 'lessons/1.html');
  const url = page.url();
  await page.click('nav.section-bar a:text-is("Challenge")');
  await page.waitForFunction(() => {
    const bar = document.querySelector('nav.section-bar').getBoundingClientRect();
    const h = document.querySelector('section.challenge h2').getBoundingClientRect();
    return Math.abs(bar.top) < 1 && h.top >= bar.bottom - 1 && h.bottom <= innerHeight;
  });
  assert.ok(await page.evaluate(() => scrollY > 0), 'scrolled');
  assert.equal(page.url(), url);
  assert.deepEqual(page.errors, []);
  await ctx.close();
});
await check('section bar: after loading a share link, a bar link asks nothing and keeps the address', async () => {
  const { ctx, page } = await newPage();
  const seen = dialogs(page, [true]);
  // Lesson 7, not the scenario's lesson 1: the share link made earlier in the bench is for it.
  await page.goto(base + 'lessons/7.html');
  await box(page).fill('// mine\n');
  await page.goto(shareLink);
  await page.waitForSelector('.banners .note.good');
  const url = page.url();
  await page.click('nav.section-bar a:text-is("Code")');
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => ({
    bar: document.querySelector('nav.section-bar').getBoundingClientRect().bottom,
    h: document.querySelector('section.code h2').getBoundingClientRect().top,
  }));
  assert.ok(m.h >= m.bar - 1 && m.h < 800, 'scrolled to the code: heading ' + m.h + ', bar ' + m.bar);
  assert.equal(page.url(), url);
  assert.equal(seen.length, 1, 'asked once, for the share link only');
  await ctx.close();
});
for (const width of [1024, 375]) {
  await check('section bar at ' + width + ' px: every link on screen, bar no wider than the window', async () => {
    const { ctx, page } = await newPage({ viewport: { width, height: 800 } });
    for (const n of [1, 8, 10]) {
      await page.goto(base + 'lessons/' + n + '.html');
      const m = await page.evaluate(() => {
        const bar = document.querySelector('nav.section-bar');
        const links = [...bar.querySelectorAll('a')].map((a) => a.getBoundingClientRect());
        return { bar: bar.getBoundingClientRect().width, scroll: bar.scrollWidth, client: bar.clientWidth, win: document.documentElement.clientWidth,
          off: links.filter((r) => r.left < 0 || r.right > document.documentElement.clientWidth || r.width === 0).length,
          height: bar.getBoundingClientRect().height };
      });
      bench.push('section bar lesson ' + n + ' at ' + width + ' px: ' + Math.round(m.height) + ' px tall');
      assert.ok(m.bar <= m.win && m.scroll <= m.client, 'lesson ' + n + ' bar ' + m.bar + ' / ' + m.win);
      assert.equal(m.off, 0, 'lesson ' + n + ': links off screen');
    }
    await ctx.close();
  });
}

await browser.close();
server.close();
console.log(results.join('\n'));
console.log('\nBench:\n' + bench.join('\n'));
const failed = results.filter((r) => r.startsWith('FAIL')).length;
console.log('\n' + (results.length - failed) + ' passed, ' + failed + ' failed');
process.exit(failed ? 1 : 0);
