// PROTOTYPE bench (issue 2): Send to game, with the folder picker replaced by a folder in the
// browser's private storage (same handle API). Run: node tests/browser/send-proto.mjs
import { createRequire } from 'node:module';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');
const root = new URL('../../site/', import.meta.url).pathname;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png' };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  const file = path.join(root, url.endsWith('/') ? url + 'index.html' : url);
  if (!file.startsWith(root) || !fs.existsSync(file)) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream' });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const base = 'http://127.0.0.1:' + server.address().port + '/';
const browser = await chromium.launch();
const results = [];
const check = async (name, fn) => {
  try { await fn(); results.push('ok   ' + name); } catch (e) { results.push('FAIL ' + name + ': ' + e.message.split('\n')[0]); }
};

// Each page's picker returns the private-storage folder named by window.__pick.
const STUB = () => {
  window.showDirectoryPicker = async () => {
    if (window.__pick === 'cancel') throw new DOMException('aborted', 'AbortError');
    const opfs = await navigator.storage.getDirectory();
    let d = opfs;
    for (const p of window.__pick.split('/')) d = await d.getDirectoryHandle(p, { create: true });
    return d;
  };
  window.__read = async (p) => {
    let d = await navigator.storage.getDirectory();
    const parts = p.split('/');
    for (const x of parts.slice(0, -1)) d = await d.getDirectoryHandle(x);
    const f = await (await d.getFileHandle(parts[parts.length - 1])).getFile();
    return f.name.endsWith('.png') ? f.size : await f.text();
  };
};

async function lessonPage(ctx, n) {
  const page = await ctx.newPage();
  page.errors = [];
  page.on('pageerror', (e) => page.errors.push(e.message));
  page.on('dialog', (d) => d.accept());
  await page.goto(base + 'lessons/' + n + '.html');
  return page;
}
const sendBtn = (page) => page.getByRole('button', { name: 'Send to game', exact: true });

const ctx = await browser.newContext();
await ctx.addInitScript(STUB);

await check('a folder that is not a profile is refused', async () => {
  const page = await lessonPage(ctx, 1);
  await page.evaluate(() => { window.__pick = 'Downloads'; });
  await sendBtn(page).click();
  await page.getByText('is not a Minecraft profile').waitFor();
  await page.close();
});

await check('lesson 1 writes its script into a profile folder and says /reload', async () => {
  const page = await lessonPage(ctx, 1);
  await page.evaluate(async () => {
    window.__pick = 'Instances/Lessons';
    let d = await navigator.storage.getDirectory();
    for (const p of ['Instances', 'Lessons', 'mods']) d = await d.getDirectoryHandle(p, { create: true });
  });
  await sendBtn(page).click();
  await page.getByText('Sent to your game (Lessons): lesson1_hello.js.').waitFor();
  await page.locator('.send-out').getByText('type /reload').waitFor();
  const text = await page.evaluate(() => window.__read('Instances/Lessons/kubejs/server_scripts/lesson1_hello.js'));
  assert.match(text, /PlayerEvents\.loggedIn/);
  assert.deepEqual(page.errors, []);
  await page.close();
});

await check('the folder is remembered: lesson 3 sends with no picker, says restart', async () => {
  const page = await lessonPage(ctx, 3);
  await page.evaluate(() => { window.__pick = 'cancel'; });
  await sendBtn(page).click();
  await page.getByText('Sent to your game (Lessons): lesson3_ruby.js, ruby.png.').waitFor();
  await page.locator('.send-out').getByText('Restart Minecraft').waitFor();
  const size = await page.evaluate(() => window.__read('Instances/Lessons/kubejs/assets/kubejs/textures/item/ruby.png'));
  assert.equal(size, fs.statSync(root + 'lessons/assets/ruby.png').size);
  await page.close();
});

await check('picking kubejs itself writes inside it; lesson 7 says F3+T', async () => {
  const page = await lessonPage(ctx, 7);
  await page.evaluate(() => { window.__pick = 'Other/kubejs'; });
  await page.locator('canvas').first().scrollIntoViewIfNeeded();
  const box = await page.locator('canvas').first().boundingBox();
  await page.mouse.click(box.x + 5, box.y + 5);
  await page.getByRole('button', { name: 'Use a different folder' }).count(); // none yet
  await sendBtn(page).click();
  await page.getByText('Sent to your game (Lessons)').waitFor();
  await page.getByRole('button', { name: 'Use a different folder' }).click();
  await page.getByText('Sent to your game (kubejs)').waitFor();
  await page.locator('.send-out').getByText('press F3+T').waitFor();
  const text = await page.evaluate(() => window.__read('Other/kubejs/server_scripts/lesson7_repaint.js'));
  assert.match(text, /give/);
  const png = await page.evaluate(() => window.__read('Other/kubejs/assets/minecraft/textures/item/diamond.png'));
  assert.ok(png > 0);
  await page.close();
});

await check('cancelling the picker changes nothing', async () => {
  const c2 = await browser.newContext();
  await c2.addInitScript(STUB);
  const page = await lessonPage(c2, 2);
  await page.evaluate(() => { window.__pick = 'cancel'; });
  await sendBtn(page).click();
  await page.waitForTimeout(300);
  assert.equal(await page.locator('.send-out').innerText(), '');
  await c2.close();
});

await check('browsers without the folder API show only Download', async () => {
  const c3 = await browser.newContext();
  await c3.addInitScript(() => { delete window.showDirectoryPicker; });
  const page = await lessonPage(c3, 1);
  assert.equal(await sendBtn(page).count(), 0);
  assert.equal(await page.getByRole('button', { name: 'Download', exact: true }).count(), 1);
  await c3.close();
});

await browser.close();
server.close();
console.log(results.join('\n'));
const failed = results.filter((r) => r.startsWith('FAIL')).length;
process.exit(failed ? 1 : 0);
