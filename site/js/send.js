// "Send to game" (ADR 0016): writes a lesson's files straight into the Minecraft profile folder
// with the File System Access API (Chrome and Edge). The folder is chosen once and remembered
// in IndexedDB; nothing leaves the computer.
import { tokenize } from './highlight.js';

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

// Only a CurseForge profile folder is accepted: it always has a mods folder inside. That
// refuses kubejs/ itself and a folder "Extract All" made from a lesson's zip.
// Returns the folder the lesson paths ("kubejs/...") are written under, or null.
export async function profileRoot(dir) {
  return (await names(dir)).includes('mods') ? { dir } : null;
}

async function allowed(handle) {
  if (!handle.queryPermission) return true;
  const opts = { mode: 'readwrite' };
  if ((await handle.queryPermission(opts)) === 'granted') return true;
  return (await handle.requestPermission(opts)) === 'granted';
}

// Asks for the folder when none is saved (or `choose` is set). Returns the root or a reason.
// A saved folder that can't be used any more is forgotten, so the next press asks again.
export async function getFolder(choose) {
  let handle = choose ? undefined : await savedFolder();
  if (handle) {
    if (!(await allowed(handle))) return { reason: 'denied' };
    let root = null;
    try { root = await profileRoot(handle); } catch (e) { root = null; }
    if (!root) { await forgetFolder(); return { reason: 'saved-unusable', name: handle.name }; }
    return { root, name: handle.name };
  }
  try {
    handle = await window.showDirectoryPicker({ id: 'mml-game', mode: 'readwrite' });
  } catch (e) {
    return { reason: 'cancelled' };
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
    const parts = f.path.split('/');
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

// What to do in the game after the files land. A script that runs when a player joins
// (PlayerEvents.loggedIn) only shows anything after leaving the world and joining it again.
export function nextStep(files) {
  const paths = files.map((f) => f.path);
  const texts = files.filter((f) => typeof f.data === 'string').map((f) => f.data);
  // script-editor, "The next step names the command to type": every command the code makes,
  // in order, each once.
  const commands = [];
  for (const t of texts) {
    // Only code counts: a command in a comment isn't made.
    const code = tokenize(t).filter((tok) => tok.type !== 'comment').map((tok) => tok.text).join('');
    for (const m of code.matchAll(/ServerEvents\.basicPublicCommand\(\s*(['"])([^'"\s]+)\1/g)) {
      if (!commands.includes(m[2])) commands.push(m[2]);
    }
  }
  const type = commands.length ? ' Then type ' + commands.map((c) => '/' + c).join(' and ') + ' in the chat.' : '';
  if (paths.some((p) => p.includes('/startup_scripts/'))) return 'Restart Minecraft, then join your test world.' + type;
  const rejoin = texts.some((t) => t.includes('PlayerEvents.loggedIn')) ? ' Then leave the world and join it again.' : '';
  if (paths.some((p) => p.includes('/assets/'))) return 'In Minecraft, press F3+T to reload pictures. Then type /reload in your test world.' + rejoin + type;
  return 'In your test world, type /reload and press Enter.' + rejoin + type;
}
