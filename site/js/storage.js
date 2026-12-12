// localStorage, wrapped so that a browser that blocks it never breaks the page (ADR 0005).
// Keys: mml:done:<n>, mml:code:<n>, mml:paint:<texture>, mml:paint-last, mml:name.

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
