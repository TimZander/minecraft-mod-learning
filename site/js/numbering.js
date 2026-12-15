// lessons, "Saved work follows its lesson": lessons 2-7 became lessons 5-10 when three /hello
// lessons were added after lesson 1. Saved work, links and backups made before then use the old
// numbers ("version 1"); this moves and maps them.

// An old lesson number's new number, or null when the old site had no such lesson.
export const oldToNew = (n) => (n === 1 ? 1 : Number.isInteger(n) && n >= 2 && n <= 7 ? n + 3 : null);

const MARK = 'mml:numbering';
const RECORD = 'mml:numbering-move';
const KINDS = ['code', 'done'];

// raw: storage that doesn't ask the browser to keep the site's data (work-backup,
// "Housekeeping doesn't ask the browser"). Returns 'done' (nothing to do), 'moved', or
// 'failed' (storage refused a write; the record keeps the old work and a later page retries).
// Order: save the old values in one record, rewrite keys 2-10 from it, set the marker, drop
// the record. Rewriting from the record again gives the same result, so a move cut short is
// finished by the next page.
export function moveSavedWork(raw) {
  if (raw.get(MARK) === '2') return 'done';
  let record = null;
  const saved = raw.get(RECORD);
  if (saved !== null) {
    try {
      record = JSON.parse(saved);
    } catch (e) {
      record = null;
    }
  }
  if (!record || typeof record !== 'object' || Array.isArray(record)) {
    record = {};
    for (let n = 2; n <= 7; n++) {
      for (const kind of KINDS) {
        const v = raw.get('mml:' + kind + ':' + n);
        if (v !== null) record['mml:' + kind + ':' + n] = v;
      }
    }
    if (Object.keys(record).length === 0) return raw.set(MARK, '2') ? 'done' : 'failed';
    if (!raw.set(RECORD, JSON.stringify(record))) return 'failed';
  }
  const target = new Map();
  for (const [key, value] of Object.entries(record)) {
    const m = /^mml:(code|done):(\d+)$/.exec(key);
    const n = m ? oldToNew(Number(m[2])) : null;
    if (n !== null && n >= 5 && typeof value === 'string') target.set('mml:' + m[1] + ':' + n, value);
  }
  for (const [key, value] of target) if (!raw.set(key, value)) return 'failed';
  for (let n = 2; n <= 10; n++) {
    for (const kind of KINDS) {
      const key = 'mml:' + kind + ':' + n;
      if (!target.has(key)) raw.remove(key);
    }
  }
  if (!raw.set(MARK, '2')) return 'failed';
  raw.remove(RECORD);
  return 'moved';
}
