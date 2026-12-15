// localStorage, wrapped so that a browser that blocks it never breaks the page (ADR 0005).
// Keys: mml:done:<n>, mml:code:<n>, mml:paint:<texture>, mml:paint-last, mml:name, and
// mml:loaded (set when a backup is loaded, so other open pages reload).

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
  if (asked || key === 'mml:paint-last') return;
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

export const store = {
  ok: probe(),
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
    try {
      window.localStorage.removeItem(key);
    } catch (e) {
      // Nothing to do: storage is blocked.
    }
  },
};
