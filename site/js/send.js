// PROTOTYPE (issue 2): "Send to game" writes a lesson's files straight into the Minecraft
// profile folder with the File System Access API (Chrome and Edge). The folder is chosen once
// and remembered in IndexedDB; nothing leaves the computer.

const DB = 'mml-send';
const KEY = 'game-folder';

export const canSend = () => typeof window !== 'undefined' && 'showDirectoryPicker' in window;

function db() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore('handles');
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idb(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const tx = d.transaction('handles', mode);
    const req = fn(tx.objectStore('handles'));
    tx.oncomplete = () => resolve(req.result);
    tx.onerror = () => reject(tx.error);
  });
}

export const savedFolder = () => idb('readonly', (s) => s.get(KEY)).catch(() => undefined);
export const forgetFolder = () => idb('readwrite', (s) => s.delete(KEY)).catch(() => undefined);
const saveFolder = (h) => idb('readwrite', (s) => s.put(h, KEY)).catch(() => undefined);

async function names(dir) {
  const out = [];
  for await (const [name] of dir.entries()) out.push(name);
  return out;
}

// The folder he picked may be the profile folder (it holds mods/ or kubejs/) or kubejs/ itself.
// Returns the folder the lesson paths ("kubejs/...") are written under, or null.
export async function profileRoot(dir) {
  if (dir.name === 'kubejs') return { dir, kubejsItself: true };
  const inside = await names(dir);
  if (inside.includes('kubejs') || inside.includes('mods')) return { dir, kubejsItself: false };
  return null;
}

async function allowed(handle) {
  if (!handle.queryPermission) return true;
  const opts = { mode: 'readwrite' };
  if ((await handle.queryPermission(opts)) === 'granted') return true;
  return (await handle.requestPermission(opts)) === 'granted';
}

// Asks for the folder when none is saved (or `choose` is set). Returns the root or a reason.
export async function getFolder(choose) {
  let handle = choose ? undefined : await savedFolder();
  if (handle && !(await allowed(handle))) return { reason: 'denied' };
  if (!handle) {
    try {
      handle = await window.showDirectoryPicker({ id: 'mml-game', mode: 'readwrite' });
    } catch (e) {
      return { reason: 'cancelled' };
    }
  }
  const root = await profileRoot(handle);
  if (!root) return { reason: 'not-profile', name: handle.name };
  await saveFolder(handle);
  return { root, name: handle.name };
}

// Writes each file under the root. Lesson paths are fixed strings from lessons.js and
// painter-core.js, never typed by the learner.
export async function writeFiles(root, files) {
  const written = [];
  for (const f of files) {
    let parts = f.path.split('/');
    if (root.kubejsItself) parts = parts.slice(1);
    let dir = root.dir;
    for (const p of parts.slice(0, -1)) dir = await dir.getDirectoryHandle(p, { create: true });
    const fh = await dir.getFileHandle(parts[parts.length - 1], { create: true });
    const w = await fh.createWritable();
    await w.write(f.data);
    await w.close();
    written.push(f.path);
  }
  return written;
}

// What to do in the game after the files land.
export function nextStep(paths) {
  if (paths.some((p) => p.includes('/startup_scripts/'))) return 'Restart Minecraft, then join your test world.';
  if (paths.some((p) => p.includes('/assets/'))) return 'In Minecraft, press F3+T to reload pictures. Then type /reload in your test world.';
  return 'In your test world, type /reload and press Enter.';
}
