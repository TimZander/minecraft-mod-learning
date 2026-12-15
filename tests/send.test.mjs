// script-editor: "Send to game" (folder check, paths written, next step), with in-memory
// stand-ins for the browser's folder handles.
import test from 'node:test';
import assert from 'node:assert/strict';
import { profileRoot, writeFiles, nextStep } from '../site/js/send.js';

function folder(name, children = {}) {
  const dirs = {};
  const files = {};
  for (const [k, v] of Object.entries(children)) dirs[k] = folder(k, v);
  return {
    name, dirs, files, kind: 'directory',
    async *entries() { for (const k of [...Object.keys(dirs), ...Object.keys(files)]) yield [k]; },
    async getDirectoryHandle(n, o) {
      if (!dirs[n]) { if (!o || !o.create) throw new Error('NotFound'); dirs[n] = folder(n); }
      return dirs[n];
    },
    async getFileHandle(n) {
      return { createWritable: async () => ({ write: async (d) => { files[n] = d; }, close: async () => {} }) };
    },
  };
}

test('only a folder with a mods folder inside is a profile', async () => {
  assert.ok(await profileRoot(folder('Mod Lessons', { mods: {} })));
  assert.ok(await profileRoot(folder('Mod Lessons', { mods: {}, kubejs: {} })));
});

test('a folder without mods is refused: Downloads, kubejs itself, or an Extract All folder', async () => {
  assert.equal(await profileRoot(folder('Downloads', { Pictures: {} })), null);
  assert.equal(await profileRoot(folder('kubejs', { server_scripts: {} })), null);
  assert.equal(await profileRoot(folder('lesson1-say-hello', { kubejs: { server_scripts: {} } })), null);
});

test('files go to the same paths as in the zip, replacing what is there', async () => {
  const p = folder('Mod Lessons', { mods: {}, kubejs: { server_scripts: {} } });
  p.dirs.kubejs.dirs.server_scripts.files['lesson1_hello.js'] = 'old';
  const files = [
    { path: 'kubejs/server_scripts/lesson1_hello.js', data: 'new' },
    { path: 'kubejs/assets/kubejs/textures/item/ruby.png', data: new Uint8Array([1, 2]) },
  ];
  const written = await writeFiles(await profileRoot(p), files);
  assert.deepEqual(written, files.map((f) => f.path));
  assert.equal(p.dirs.kubejs.dirs.server_scripts.files['lesson1_hello.js'], 'new');
  assert.deepEqual(p.dirs.kubejs.dirs.assets.dirs.kubejs.dirs.textures.dirs.item.files['ruby.png'], new Uint8Array([1, 2]));
});

test('the next step: restart for startup scripts, F3+T then /reload for textures, else /reload', () => {
  const f = (path, data = '') => ({ path, data });
  assert.match(nextStep([f('kubejs/startup_scripts/lesson3_ruby.js'), f('kubejs/assets/kubejs/textures/item/ruby.png', new Uint8Array(1))]), /Restart Minecraft/);
  const s4 = nextStep([f('kubejs/server_scripts/lesson4_wand.js', "ItemEvents.rightClicked('minecraft:stick', event => {})")]);
  assert.match(s4, /\/reload/);
  assert.doesNotMatch(s4, /F3|Restart|join/);
});

test('a script that runs on joining also says to leave the world and join it again', () => {
  const join = "PlayerEvents.loggedIn(event => {})";
  const s1 = nextStep([{ path: 'kubejs/server_scripts/lesson1_hello.js', data: join }]);
  assert.match(s1, /\/reload.*leave the world and join it again/);
  const s7 = nextStep([{ path: 'kubejs/server_scripts/lesson7_repaint.js', data: join }, { path: 'kubejs/assets/minecraft/textures/item/diamond.png', data: new Uint8Array(1) }]);
  assert.match(s7, /F3\+T.*\/reload.*leave the world and join it again/);
});

// script-editor: "The next step names the command to type".
test('a command script says /reload, then each command by name, and not to leave the world', () => {
  const hello = "ServerEvents.basicPublicCommand('hello', event => {})";
  const s2 = nextStep([{ path: 'kubejs/server_scripts/lesson2_hello.js', data: hello }]);
  assert.match(s2, /\/reload.*\/hello/);
  assert.doesNotMatch(s2, /leave|join/);
  const two = hello + '\nServerEvents.basicPublicCommand("bye", event => {})\n' + hello;
  const sBye = nextStep([{ path: 'kubejs/server_scripts/lesson2_hello.js', data: two }]);
  assert.match(sBye, /\/reload.*\/hello.*\/bye/);
  assert.equal(sBye.match(/\/hello/g).length, 1, 'each command once');
});

test('a command in a comment is not named', () => {
  const code = "ServerEvents.basicPublicCommand('hello', event => {})\n// ServerEvents.basicPublicCommand('bye', event => {})\n/* ServerEvents.basicPublicCommand('old', e => {}) */";
  const s = nextStep([{ path: 'kubejs/server_scripts/lesson2_hello.js', data: code }]);
  assert.match(s, /\/hello/);
  assert.doesNotMatch(s, /\/bye|\/old/);
});

test('a command script that also reacts to joining still says to rejoin', () => {
  const both = "ServerEvents.basicPublicCommand('hello', event => {})\nPlayerEvents.loggedIn(event => {})";
  const s = nextStep([{ path: 'kubejs/server_scripts/lesson2_hello.js', data: both }]);
  assert.match(s, /\/reload.*\/hello/);
  assert.match(s, /leave the world and join it again/);
});

test('with a startup script, restart comes before the commands', () => {
  const s = nextStep([
    { path: 'kubejs/startup_scripts/lesson6_ruby.js', data: "StartupEvents.registry('item', event => {})" },
    { path: 'kubejs/server_scripts/lesson2_hello.js', data: "ServerEvents.basicPublicCommand('hello', event => {})" },
  ]);
  assert.match(s, /Restart Minecraft.*\/hello/);
});
