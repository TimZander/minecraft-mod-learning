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

test('a folder with mods or kubejs inside is a profile; one named kubejs is used as is', async () => {
  assert.equal((await profileRoot(folder('Mod Lessons', { mods: {} }))).kubejsItself, false);
  assert.equal((await profileRoot(folder('Mod Lessons', { kubejs: {} }))).kubejsItself, false);
  assert.equal((await profileRoot(folder('kubejs'))).kubejsItself, true);
});

test('a folder that is not a profile is refused', async () => {
  assert.equal(await profileRoot(folder('Downloads', { Pictures: {} })), null);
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

test('picking kubejs itself writes inside it, not in a kubejs folder within it', async () => {
  const k = folder('kubejs');
  await writeFiles(await profileRoot(k), [{ path: 'kubejs/server_scripts/a.js', data: 'x' }]);
  assert.equal(k.dirs.server_scripts.files['a.js'], 'x');
  assert.equal(k.dirs.kubejs, undefined);
});

test('the next step: restart for startup scripts, F3+T then /reload for textures, else /reload', () => {
  assert.match(nextStep(['kubejs/startup_scripts/lesson3_ruby.js', 'kubejs/assets/kubejs/textures/item/ruby.png']), /Restart Minecraft/);
  const s7 = nextStep(['kubejs/server_scripts/lesson7_repaint.js', 'kubejs/assets/minecraft/textures/item/diamond.png']);
  assert.match(s7, /F3\+T.*\/reload/);
  assert.match(nextStep(['kubejs/server_scripts/lesson1_hello.js']), /\/reload/);
  assert.doesNotMatch(nextStep(['kubejs/server_scripts/lesson1_hello.js']), /F3|Restart/);
});
