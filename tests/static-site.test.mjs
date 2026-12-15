// static-site: "No third-party requests", "Site is static files in site/".
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = new URL('../site/', import.meta.url).pathname;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const files = walk(root);
const text = (f) => fs.readFileSync(f, 'utf8');

test('the site has its pages', () => {
  for (const p of ['index.html', 'setup.html', 'style.css', 'js/app.js']) assert.ok(fs.existsSync(path.join(root, p)), p);
});

test('no file loads anything from another host', () => {
  const offenders = [];
  for (const f of files.filter((f) => /\.(html|css|js)$/.test(f))) {
    const s = text(f);
    const loads = [
      ...s.matchAll(/\bsrc\s*=\s*["']?\s*((?:https?:)?\/\/[^"'\s>]+)/gi),
      ...s.matchAll(/<link\b[^>]*\bhref\s*=\s*["']?((?:https?:)?\/\/[^"'\s>]+)/gi),
      ...s.matchAll(/url\(\s*["']?((?:https?:)?\/\/[^"')]+)/gi),
      ...s.matchAll(/@import\s+["']((?:https?:)?\/\/[^"']+)/gi),
      ...s.matchAll(/\bimport\b[^'"\n]*["']((?:https?:)?\/\/[^"']+)/g),
      ...s.matchAll(/\bfetch\s*\(\s*["'`]((?:https?:)?\/\/[^"'`]+)/g),
      ...s.matchAll(/\b(?:XMLHttpRequest|WebSocket|EventSource|sendBeacon)\b/g),
    ];
    for (const m of loads) offenders.push(path.relative(root, f) + ': ' + m[0]);
  }
  assert.deepEqual(offenders, []);
});

test('the site never inserts text as HTML', () => {
  for (const f of files.filter((f) => f.endsWith('.js'))) {
    assert.doesNotMatch(text(f), /\.(innerHTML|outerHTML)\s*=|insertAdjacentHTML|document\.write\s*\(/, path.relative(root, f));
    assert.doesNotMatch(text(f), /\beval\s*\(/, path.relative(root, f));
  }
});

test('nothing in site/ needs building: only plain web files', () => {
  for (const f of files) assert.match(f, /\.(html|css|js|png|json|svg|ico|txt)$|_headers$/, f);
});

// static-site: "The home page links to the source code".
test('the home page links to the GitHub repository with a plain link', () => {
  const html = fs.readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
  assert.match(html, /<a href="https:\/\/github\.com\/TimZander\/minecraft-mod-learning"[^>]*>/);
  assert.doesNotMatch(html, /<(script|link|img|iframe)[^>]+github/);
});
