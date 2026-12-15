// setup-guide: every requirement, read from site/setup.html; and each lesson's steps link to
// the unzip steps ("Setup guide shows how to put a download in place").
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { LESSONS } from '../site/lessons/lessons.js';

const html = fs.readFileSync(new URL('../site/setup.html', import.meta.url), 'utf8');
const text = (s) => s.replace(/<[^>]+>/g, ' ').replace(/&[a-z]+;/g, ' ').replace(/\s+/g, ' ');
const section = (id) => {
  const m = new RegExp('<section id="' + id + '">([\\s\\S]*?)</section>').exec(html);
  assert.ok(m, 'section #' + id);
  return text(m[1]);
};
const firstSection = () => text(/<section[^>]*>([\s\S]*?)<\/section>/.exec(html)[1]);

test('names the game setup in the first section', () => {
  const s = firstSection();
  for (const word of ['1.21.1', 'NeoForge', 'KubeJS 2101.7', '21.1']) assert.ok(s.includes(word), word);
});

test('numbered CurseForge steps that end with what to see', () => {
  const s = section('profile');
  assert.match(html, /<section id="profile">[\s\S]*?<ol>/);
  for (const word of ['CurseForge', 'Create Custom Profile', '1.21.1', 'NeoForge', 'KubeJS', 'Play']) assert.ok(s.includes(word), word);
  assert.match(s, /It worked if.*title screen.*kubejs/);
  assert.match(s, /called just KubeJS.*don't need any of the others/, 'only the mod called just KubeJS');
  assert.doesNotMatch(s, /Files/, 'no Files list');
  assert.match(s, /Click Install.*version.*starts with 2101\.7/, 'Install, then check the version');
});

test('explains the kubejs folder: how to open it and what each folder is for', () => {
  const s = section('folder');
  assert.ok(s.includes('Open Folder'));
  for (const f of ['server_scripts', 'startup_scripts', 'assets']) assert.match(s, new RegExp(f + ' : \\S'), f);
});

test('explains how to load changes', () => {
  const s = section('reload');
  assert.match(s, /server_scripts.*\/reload/);
  assert.match(s, /assets.*F3\+T.*restart/);
  assert.match(s, /startup_scripts.*(close|restart)/i);
});

test('shows where script errors appear, with file and line', () => {
  const s = section('errors');
  assert.match(s, /\/kubejs errors server/);
  assert.match(s, /file and (the )?line/);
});

test('numbered unzip steps that end with the script in place, not a new folder', () => {
  assert.match(html, /<section id="unzip">[\s\S]*?<ol>/);
  const s = section('unzip');
  assert.match(s, /Drag that kubejs folder onto your profile folder/);
  assert.match(s, /Replace/);
  assert.match(s, /It worked if.*server_scripts.*lesson1_hello\.js.*no new folder/);
});

test('the unzip steps say Send to game does it in one press in Chrome or Edge', () => {
  assert.match(section('unzip'), /Chrome or Edge.*Send to game/);
});

test("every lesson's first step that loads files says Send to game, or Download and the unzip steps", () => {
  for (const l of LESSONS) {
    const st = l.steps.find((x) => x.includes('{unzip}'));
    assert.match(st, /Send to game.*Download.*\{unzip\}/, 'lesson ' + l.n);
  }
});

test("every lesson's in-game steps link to the unzip steps", () => {
  for (const l of LESSONS) assert.ok(l.steps.some((s) => s.includes('{unzip}')), 'lesson ' + l.n);
});

test('the first section links to the CurseForge app, Minecraft Java Edition and KubeJS', () => {
  const first = /<section[^>]*>([\s\S]*?)<\/section>/.exec(html)[1];
  const hrefs = [...first.matchAll(/<a\b[^>]*href="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(hrefs.some((h) => /^https:\/\/www\.curseforge\.com\/download\/app/.test(h)), 'CurseForge app');
  assert.ok(hrefs.some((h) => /^https:\/\/www\.minecraft\.net\/.*java/i.test(h)), 'Minecraft Java Edition');
  assert.ok(hrefs.some((h) => /^https:\/\/www\.curseforge\.com\/minecraft\/mc-mods\/kubejs\b/.test(h)), 'KubeJS');
});

test('a test mod that already works comes after the unzip steps, with what to see', () => {
  assert.ok(html.indexOf('<section id="test-mod">') > html.indexOf('<section id="unzip">'), 'after unzip');
  const s = section('test-mod');
  assert.ok(s.includes('Hello! Your mods are working.'));
  assert.match(s, /Send to game.*Download the test mod.*kubejs folder in your profile folder/, 'put it in place');
  assert.match(s, /open your Test world/, 'join the test world');
  assert.match(html, /<section id="test-mod">[\s\S]*?href="#errors"/);
  assert.match(html, /<section id="test-mod">[\s\S]*?id="test-mod-download"/);
  assert.match(html, /<script type="module" src="js\/app\.js"><\/script>/);
});

// setup-guide: "The first Send to game is done with a grown-up".
test('the Send to game part says to do the first send with a grown-up', () => {
  const html = fs.readFileSync(new URL('../site/setup.html', import.meta.url), 'utf8');
  const unzip = html.slice(html.indexOf('id="unzip"'), html.indexOf('id="test-mod"'));
  const text = unzip.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  assert.match(text, /Send to game[^.]*\.[^]*grown-up/);
  assert.match(text, /first time[^.]*grown-up|grown-up[^.]*first time/);
  assert.match(text, /After that, one press[^.]*don't need any help/);
});
