// localStorage, wrapped so that a browser that blocks it never breaks the page (ADR 0005).
// Keys: mml:done:<n>, mml:code:<n>, mml:paint:<texture>, mml:paint-last, mml:name, and
// mml:loaded (set when a backup is loaded, so other open pages reload), mml:skip:<n> (went on
// past lesson n's "finish the one before first" note), mml:numbering and mml:numbering-move
// (saved work moved to the ten-lesson numbers; numbering.js).

function probe() {
  try {
    const k = 'mml:probe';
    window.localStorage.setItem(k, '1');
    window.localStorage.removeItem(k);
    return true;
  } catch (e) {
    return false;
  }
}

// work-backup, "The site asks the browser to keep its data": once per page visit, after the
// first saved piece of work, ask the browser not to clear the site's data by itself. Never
// awaited, so the save never waits for the answer (Firefox shows a question).
let asked = false;
function askToKeep(key) {
  // Picking a painter choice, and housekeeping, aren't work (work-backup).
  if (asked || key === 'mml:paint-last' || key.startsWith('mml:skip:') || key.startsWith('mml:numbering')) return;
  asked = true;
  try {
    const s = navigator.storage;
    if (!s || typeof s.persist !== 'function') return;
    Promise.resolve(typeof s.persisted === 'function' ? s.persisted() : false)
      .then((kept) => (kept ? null : s.persist()))
      .catch(() => {});
  } catch (e) {
    // The browser doesn't offer it: nothing to do.
  }
}

// Storage for housekeeping (numbering.js): the same, but it never asks the browser to keep data.
export const raw = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch (e) {
      return false;
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      // Nothing to do: storage is blocked.
    }
  },
};

// While a move of saved work can't finish, lesson work is left alone (lessons, "Saved work
// follows its lesson"): pages read none and save none, and say so like blocked storage.
let locked = false;
const isWork = (key) => /^mml:(code|done|paint):/.test(key) || key === 'mml:name';

export const store = {
  ok: probe(),
  lockWork() {
    locked = true;
    this.ok = false;
  },
  get(key) {
    if (locked && isWork(key)) return null;
    try {
      return window.localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  },
  set(key, value) {
    if (locked && isWork(key)) return false;
    try {
      window.localStorage.setItem(key, value);
    } catch (e) {
      return false;
    }
    askToKeep(key);
    return true;
  },
  keys() {
    try {
      const out = [];
      for (let i = 0; i < window.localStorage.length; i++) out.push(window.localStorage.key(i));
      return out;
    } catch (e) {
      return [];
    }
  },
  remove(key) {
    if (locked && isWork(key)) return;
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      // Nothing to do: storage is blocked.
    }
  },
};
