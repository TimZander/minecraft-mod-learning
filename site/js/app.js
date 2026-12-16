// Draws the home page and the lesson pages, and wires up the editor, Download, Share, done
// marks and the name. All text goes into the page with textContent, never as HTML.
import { LESSONS, TEST_MOD } from '../lessons/lessons.js';
import { store, raw } from './storage.js';
import { moveSavedWork } from './numbering.js';
import { createEditor } from './editor.js';
import { checkSyntax, rhinoWarnings } from './check.js';
import { makeZip } from './zip.js';
import { makeShareData, readShareData, makeReviewData, readReviewData } from './share.js';
import { makeBackup, readBackup, applyBackup, backupFileName, BACKUP_LIMIT } from './backup.js';
import { tokenize } from './highlight.js';
import { TEXTURE_CHOICES, paintingFiles, shareTextures } from './painter-core.js';
import { createPainter } from './painter.js';
import { canSend, getFolder, savedFolder, forgetFolder, writeFiles, nextStep } from './send.js';

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
};

// Text with `code` in backticks, and "{unzip}" as a link to the setup guide's unzip steps.
function rich(text, setupHref) {
  const frag = document.createDocumentFragment();
  text.split(/(`[^`]*`|\{unzip\})/).forEach((part) => {
    if (!part) return;
    if (part === '{unzip}') {
      const a = el('a', null, 'how to put a download in place');
      a.href = setupHref + '#unzip';
      frag.appendChild(a);
    } else if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
      frag.appendChild(el('code', null, part.slice(1, -1)));
    } else {
      frag.appendChild(document.createTextNode(part));
    }
  });
  return frag;
}

function storageNote(parent) {
  if (store.ok) return;
  const note = el('p', 'note warn', "This browser isn't letting the site save anything. Everything works, but your done marks, code changes, paintings and name won't be kept after you leave the page.");
  note.setAttribute('role', 'status');
  parent.prepend(note);
}

// ---------- Home page ----------

function home() {
  const main = document.querySelector('main');
  storageNote(main);
  const greeting = document.getElementById('greeting');
  const input = document.getElementById('name');
  const showName = () => {
    const name = (store.get('mml:name') || '').trim();
    greeting.textContent = name ? 'Hi, ' + name + '!' : 'Hi there!';
    if (document.activeElement !== input) input.value = name;
  };
  input.addEventListener('input', () => {
    const v = input.value.trim().slice(0, 40);
    if (v) store.set('mml:name', v);
    else store.remove('mml:name');
    showName();
  });
  showName();
  const showDone = () => {
    for (const li of document.querySelectorAll('[data-lesson-item]')) {
      const n = li.getAttribute('data-lesson-item');
      li.classList.remove('done');
      for (const m of li.querySelectorAll('.done-mark')) m.remove();
      if (store.get('mml:done:' + n) === '1') {
        li.classList.add('done');
        li.appendChild(el('span', 'done-mark', '✓ done'));
      }
    }
  };
  showDone();
  keepSafe(document.getElementById('keep-safe'), () => { showName(); showDone(); });
  reloadOnBackup();
}

// Every open page reloads when a backup is loaded in another tab, so nothing old is written
// over it (work-backup, "A backup can be loaded after asking").
function reloadOnBackup() {
  window.addEventListener('storage', (e) => {
    if (e.key === 'mml:loaded') location.reload();
  });
}

const RULES = {
  lessons: LESSONS.map((l) => l.n),
  textures: TEXTURE_CHOICES.map((c) => c.texture),
};
const starterOf = (n) => LESSONS.find((l) => l.n === n).files.find((f) => f.editable).starter;

// The home page's "Save a backup", "Load a backup" and "Share for review" buttons.
function keepSafe(spot, refresh) {
  if (!spot) return;
  const row = el('div', 'toolbar');
  const saveBtn = el('button', null, 'Save a backup');
  const loadBtn = el('button', null, 'Load a backup');
  const reviewBtn = el('button', null, 'Share for review');
  for (const b of [saveBtn, loadBtn, reviewBtn]) b.type = 'button';
  const picker = el('input');
  picker.type = 'file';
  picker.accept = '.json,application/json';
  picker.hidden = true;
  picker.id = 'backup-file';
  row.append(saveBtn, loadBtn, reviewBtn, picker);
  const out = el('div', 'keep-out');
  out.setAttribute('aria-live', 'polite');
  spot.append(row, out);
  const say = (cls, text) => {
    out.textContent = '';
    out.appendChild(el('p', cls, text));
  };

  saveBtn.addEventListener('click', () => {
    out.textContent = '';
    const made = makeBackup(store, RULES);
    if (!made.ok) {
      say('note warn', 'Your work is too big for a backup file. Lesson ' + made.lesson + ' has the most code: make it shorter, or press Start over on it if you no longer need it.');
      return;
    }
    saveFile(new Blob([made.text], { type: 'application/json' }), backupFileName(new Date()));
  });

  loadBtn.addEventListener('click', () => {
    picker.value = '';
    picker.click();
  });
  picker.addEventListener('change', async () => {
    const file = picker.files && picker.files[0];
    if (!file) return;
    const bad = () => say('note warn', "This file isn't a backup the site can load. Your work wasn't changed.");
    // A UTF-8 character is at most 4 bytes, so a bigger file has too many characters.
    if (file.size > BACKUP_LIMIT * 4) return bad();
    let text;
    try {
      text = await file.text();
    } catch (e) {
      return bad();
    }
    const read = readBackup(text, RULES);
    if (!read.ok) return bad();
    const ask = 'Load this backup?\n\nIt replaces all the work saved in this browser: code, done marks, paintings and name. ' +
      'Work that is saved here and not in the backup will be lost.';
    if (!window.confirm(ask)) {
      say('note', 'OK, your work stays as it was.');
      return;
    }
    if (!applyBackup(store, read.backup)) {
      say('note warn', "The backup couldn't be loaded: this browser isn't letting the site save it. Your work wasn't changed.");
      return;
    }
    refresh();
    say('note good', 'Backup loaded! Your lessons have the code from the backup.');
  });

  reviewBtn.addEventListener('click', async () => {
    out.textContent = '';
    const code = {};
    const done = [];
    for (const n of RULES.lessons) {
      const saved = store.get('mml:code:' + n);
      if (typeof saved === 'string' && saved !== starterOf(n)) code[n] = saved;
      if (store.get('mml:done:' + n) === '1') done.push(n);
    }
    const made = await makeReviewData({ code, done });
    if (!made.ok && made.reason === 'nothing') {
      say('note', "You haven't changed any lesson's code yet, so there is no changed code to share yet.");
      return;
    }
    if (!made.ok) {
      say('note warn', 'All your work is too big for one link. You can still share each lesson from its own page with its Share button.');
      return;
    }
    const link = new URL('review.html', location.href).href.split('#')[0] + '#r=' + made.data;
    await copyLink(out, link, 'Link copied! Send it to your teacher or a parent.', 'Review link');
  });
}

// Copies a link, or shows it selected in a box to copy by hand (share-links, "A link can be
// copied by hand").
async function copyLink(out, link, copied, label) {
  try {
    await navigator.clipboard.writeText(link);
    out.appendChild(el('p', 'note good', copied));
  } catch (e) {
    out.appendChild(el('p', 'note', "Couldn't copy the link by itself. Copy it from this box:"));
    const box = el('input', 'share-link');
    box.type = 'text';
    box.readOnly = true;
    box.value = link;
    box.setAttribute('aria-label', label);
    out.appendChild(box);
    box.focus();
    box.select();
  }
}

// ---------- Lesson page ----------

function scratchBlock(scratch) {
  const b = el('span', 'scratch scratch-' + scratch.category, scratch.block);
  return b;
}

function lesson(n) {
  const L = LESSONS.find((l) => l.n === n);
  const main = document.querySelector('main');
  main.textContent = '';
  const setupHref = '../setup.html';

  const nav = el('nav', 'crumbs');
  const homeLink = el('a', null, '← All lessons');
  homeLink.href = '../index.html';
  const conceptsLink = el('a', null, 'Concepts');
  conceptsLink.href = '../concepts.html';
  nav.append(homeLink, el('span', null, ' · Lesson ' + n + ' of ' + LESSONS.length + ' · '), conceptsLink);
  main.appendChild(nav);
  // lessons, "Lessons have a section bar": filled once the parts are drawn.
  const bar = el('nav', 'section-bar');
  bar.setAttribute('aria-label', 'Parts of this lesson');
  main.appendChild(bar);
  main.appendChild(el('h1', null, 'Lesson ' + n + ': ' + L.title));
  const banners = el('div', 'banners');
  main.appendChild(banners);
  storageNote(banners);
  nudge(n, banners);

  const parts = [];
  const section = (heading, cls, id, label) => {
    const s = el('section', cls);
    s.id = id;
    s.appendChild(el('h2', null, heading));
    main.appendChild(s);
    parts.push({ s, label });
    return s;
  };

  const goal = section('Goal', 'goal', 'goal', 'Goal');
  goal.appendChild(el('p', null)).appendChild(rich(L.goal, setupHref));

  const ideas = section(L.ideas.length === 1 ? 'New idea' : 'New ideas', 'ideas', 'ideas', 'Ideas');
  for (const idea of L.ideas) {
    const card = el('div', 'idea');
    card.appendChild(el('h3', null, idea.name));
    card.appendChild(el('p', null)).appendChild(rich(idea.text, setupHref));
    const sc = el('p', 'scratch-line');
    sc.append(el('span', 'scratch-label', 'In Scratch: '), scratchBlock(idea.scratch));
    card.appendChild(sc);
    // lessons, "Each idea has a Tell me more": a toggle, closed at first.
    const more = ideaMore(idea, setupHref);
    more.hidden = true;
    more.id = 'more-' + idea.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const moreBtn = el('button', 'tell-more', 'Tell me more');
    moreBtn.type = 'button';
    moreBtn.setAttribute('aria-expanded', 'false');
    moreBtn.setAttribute('aria-controls', more.id);
    moreBtn.addEventListener('click', () => {
      more.hidden = !more.hidden;
      moreBtn.setAttribute('aria-expanded', String(!more.hidden));
    });
    card.append(moreBtn, more);
    ideas.appendChild(card);
  }

  const how = section('How it works', 'explanation', 'how-it-works', 'How it works');
  for (const p of L.explanation) how.appendChild(el('p', null)).appendChild(rich(p, setupHref));

  // The code, its editor and its buttons.
  const codeSec = section('The code', 'code', 'the-code', 'Code');
  const file = L.files.find((f) => f.editable);
  const fileLine = el('p', 'file-path');
  fileLine.append(document.createTextNode('File: '), el('code', null, file.path));
  codeSec.appendChild(fileLine);
  const codeKey = 'mml:code:' + n;
  const saved = store.get(codeKey);
  const status = el('div', 'check-status');
  status.setAttribute('aria-live', 'polite');
  let lastCheck = { ok: true };
  let checkTimer = null;
  const runCheck = (value) => {
    lastCheck = checkSyntax(value);
    const warnings = lastCheck.ok ? rhinoWarnings(value) : [];
    status.textContent = '';
    if (!lastCheck.ok) {
      status.className = 'check-status bad';
      status.appendChild(el('p', null, '✗ ' + lastCheck.message));
    } else if (warnings.length) {
      status.className = 'check-status warn';
      for (const w of warnings) status.appendChild(el('p', null, '⚠ Line ' + w.line + ' uses ' + w.what));
    } else {
      status.className = 'check-status good';
      status.appendChild(el('p', null, '✓ The code looks ready.'));
    }
    editor.setErrorLine(lastCheck.ok ? null : lastCheck.line);
  };
  const editor = createEditor(codeSec, {
    value: saved !== null ? saved : file.starter,
    label: 'Code for lesson ' + n,
    onChange: (value) => {
      if (value === file.starter) store.remove(codeKey);
      else store.set(codeKey, value);
      clearTimeout(checkTimer);
      checkTimer = setTimeout(() => runCheck(value), 150);
    },
  });
  codeSec.appendChild(status);

  let painter = null;
  if (L.painter) {
    const pSec = el('div', 'painter-wrap');
    pSec.appendChild(el('h3', null, 'Painter'));
    codeSec.appendChild(pSec);
    painter = createPainter(pSec);
  }

  const toolbar = el('div', 'toolbar');
  const downloadBtn = el('button', 'primary', 'Download');
  const shareBtn = el('button', null, 'Share');
  const resetBtn = el('button', 'danger', 'Start over');
  for (const b of [downloadBtn, shareBtn, resetBtn]) b.type = 'button';
  const lessonFiles = (verb) => {
    const value = editor.value;
    const check = checkSyntax(value);
    if (!check.ok && !window.confirm(check.message + '\n\n' + verb + ' anyway?')) return null;
    const files = [];
    for (const f of L.files) {
      if (f.editable) files.push({ path: f.path, data: value });
      else if (f.base64) files.push({ path: f.path, data: Uint8Array.from(atob(f.base64), (c) => c.charCodeAt(0)) });
    }
    if (painter) files.push(...paintingFiles(painter.paintings()));
    return files;
  };
  const sender = sendControls(() => lessonFiles('Send'));
  if (sender) { toolbar.append(sender.btn); downloadBtn.className = ''; }
  toolbar.append(downloadBtn, shareBtn, resetBtn);
  codeSec.appendChild(toolbar);
  if (sender) codeSec.appendChild(sender.out);
  const shareOut = el('div', 'share-out');
  shareOut.setAttribute('aria-live', 'polite');
  codeSec.appendChild(shareOut);

  resetBtn.addEventListener('click', () => {
    if (window.confirm('Put the starter code back? Your changes to this lesson will be lost.')) {
      editor.value = file.starter;
      store.remove(codeKey);
    }
  });

  downloadBtn.addEventListener('click', () => {
    const files = lessonFiles('Download');
    if (files) saveZip(files, 'lesson' + n + '-' + L.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.zip');
  });

  shareBtn.addEventListener('click', async () => {
    shareOut.textContent = '';
    const work = { lesson: n, code: editor.value };
    if (painter) {
      work.texture = painter.texture;
      if (painter.painting) work.painting = painter.painting;
    }
    const made = await makeShareData(work);
    if (!made.ok) {
      shareOut.appendChild(el('p', 'note warn', 'Your mod is too big to share as a link. Try making the code shorter.'));
      return;
    }
    const link = location.href.split('#')[0] + '#s=' + made.data;
    await copyLink(shareOut, link, 'Link copied! Paste it to a friend.', 'Share link');
  });

  const steps = section('Try it in the game', 'steps', 'try-it', 'Try it');
  const ol = el('ol');
  for (const s of L.steps) ol.appendChild(el('li', null)).appendChild(rich(s, setupHref));
  steps.appendChild(ol);

  const ch = section('Challenge', 'challenge', 'challenge', 'Challenge');
  ch.appendChild(el('p', null)).appendChild(rich(L.challenge, setupHref));
  const hintBtn = el('button', null, 'Hint');
  hintBtn.type = 'button';
  hintBtn.setAttribute('aria-expanded', 'false');
  const hint = el('p', 'hint');
  hint.hidden = true;
  hint.appendChild(rich(L.hint, setupHref));
  hintBtn.addEventListener('click', () => {
    hint.hidden = false;
    hintBtn.setAttribute('aria-expanded', 'true');
  });
  ch.append(hintBtn, hint);

  if (L.explore) {
    const ex = section('Explore more (extra credit)', 'explore', 'explore-more', 'Explore more');
    const e = L.explore;
    ex.appendChild(el('p', null)).appendChild(rich('Just for fun: the next lessons don\'t need this. This lesson used ' + e.thing + '. ' + e.text, setupHref));
    const ul = el('ul');
    for (const t of e.tries) ul.appendChild(el('li', null)).appendChild(rich(t, setupHref));
    ex.appendChild(ul);
    const more = el('p', null, 'Read more on ');
    const a = el('a', null, e.link.label);
    a.href = e.link.href;
    a.rel = 'noopener';
    more.append(a, document.createTextNode('. Later, when you use a code editor, the ProbeJS mod can list everything for you.'));
    ex.appendChild(more);
  }

  // Done mark and previous / next.
  const foot = el('footer', 'lesson-foot');
  const doneBtn = el('button', 'done-btn');
  doneBtn.type = 'button';
  const showDone = () => {
    const done = store.get('mml:done:' + n) === '1';
    doneBtn.textContent = done ? '✓ Done! (press to undo)' : 'Mark as done';
    doneBtn.setAttribute('aria-pressed', String(done));
  };
  doneBtn.addEventListener('click', () => {
    if (store.get('mml:done:' + n) === '1') store.remove('mml:done:' + n);
    else store.set('mml:done:' + n, '1');
    showDone();
  });
  showDone();
  const pn = el('div', 'prev-next');
  if (n > 1) {
    const a = el('a', 'prev', '← Lesson ' + (n - 1) + ': ' + LESSONS[n - 2].title);
    a.href = String(n - 1) + '.html';
    a.rel = 'prev';
    pn.appendChild(a);
  }
  if (n < LESSONS.length) {
    const a = el('a', 'next', 'Lesson ' + (n + 1) + ': ' + LESSONS[n].title + ' →');
    a.href = String(n + 1) + '.html';
    a.rel = 'next';
    pn.appendChild(a);
  }
  foot.append(doneBtn, pn);
  main.appendChild(foot);

  // The bar's links scroll without touching the address, so a share link's "#s=" and the
  // Back button stay as they were.
  for (const { s, label } of parts) {
    const a = el('a', null, label);
    a.href = '#' + s.id;
    a.addEventListener('click', (e) => {
      e.preventDefault();
      scrollBelowBar(s, bar);
    });
    bar.appendChild(a);
  }
  // A link to a part (the Concepts page links to "#ideas"): the browser's own jump lands there,
  // and scroll-margin-top (the bar's height, kept up to date here) keeps the heading below it.
  const barHeight = () => document.documentElement.style.setProperty('--bar-h', (bar.offsetHeight + 8) + 'px');
  barHeight();
  window.addEventListener('resize', barHeight);

  runCheck(editor.value);
  openShareLink(n, editor, painter, banners, codeKey);
  // A link pasted into a tab already on this lesson only changes the part after "#".
  window.addEventListener('hashchange', () => openShareLink(n, editor, painter, banners, codeKey));
  reloadOnBackup();
}

// A share link: "#s=<data>". Always ask before loading, and always take it off the address
// bar afterwards, so reloading doesn't ask again.
async function openShareLink(n, editor, painter, banners, codeKey) {
  if (!location.hash.startsWith('#s=')) return;
  const data = location.hash.slice(3);
  history.replaceState(null, '', location.pathname + location.search);
  const result = await readShareData(data, { lesson: n, lessons: LESSONS.map((l) => l.n), textures: shareTextures(LESSONS.find((l) => l.n === n)) });
  if (!result.ok) {
    const note = el('p', 'note warn', "This share link didn't work." + (result.lesson ? ' It is for lesson ' + result.lesson + ', not this one.' : '') + " Your code wasn't changed.");
    if (result.lesson) {
      // share-links, "A link for another lesson points to it": the same data, on its lesson.
      const there = LESSONS.find((l) => l.n === result.lesson);
      const a = el('a', null, 'Open it on lesson ' + there.n + ': ' + there.title);
      a.href = there.n + '.html#s=' + data;
      note.append(document.createTextNode(' '), a);
    }
    banners.appendChild(note);
    return;
  }
  banners.appendChild(el('p', 'note', 'Someone shared a mod with you. Only download shared code from people you trust: once it is in your game, it runs there.'));
  const w = result.work;
  const choice = w.texture ? TEXTURE_CHOICES.find((c) => c.texture === w.texture) : null;
  const what = 'Load the shared version of this lesson into the editor?\n\nIt replaces your code for lesson ' + n +
    (w.painting && choice ? ', and your ' + choice.name + ' painting' : '') + '.' +
    '\n\nOnly use links from people you trust.';
  if (!window.confirm(what)) {
    banners.appendChild(el('p', 'note', 'OK, your own version stays.'));
    return;
  }
  editor.value = w.code;
  store.set(codeKey, w.code);
  if (painter && w.texture) painter.load(w.texture, w.painting || null);
  banners.appendChild(el('p', 'note good', 'Loaded the shared version.'));
}

// A "Send to game" button (only where the browser can write to a picked folder) and the place
// its result is shown. getFiles returns the files to write, or null to stop.
function sendControls(getFiles) {
  if (!canSend()) return null;
  const btn = el('button', 'primary', 'Send to game');
  btn.type = 'button';
  const out = el('div', 'send-out');
  out.setAttribute('aria-live', 'polite');
  const say = (cls, text) => out.appendChild(el('p', cls, text));
  const send = async (choose) => {
    const files = getFiles();
    if (!files) return;
    out.textContent = '';
    if (choose || !(await savedFolder())) {
      const ask = 'Next, pick your Minecraft profile folder.\n\n' +
        'In the CurseForge app: click your profile, click the three dots next to Play, then Open Folder. ' +
        'Copy the address from the top of that window and paste it into the next window.\n\n' +
        "The site only writes the lesson's files into that folder's kubejs folder.";
      if (!window.confirm(ask)) return;
    }
    const got = await getFolder(choose);
    if (got.reason === 'cancelled') return;
    const offerChange = () => {
      const change = el('button', 'link', 'Use a different folder');
      change.type = 'button';
      change.addEventListener('click', () => send(true));
      out.appendChild(change);
    };
    const pickHint = ' Press Send to game and pick the folder CurseForge opens (three dots next to Play, then Open Folder).';
    if (got.reason === 'denied') say('note', 'The browser did not allow it. Press Send to game again and choose Allow.');
    else if (got.reason === 'not-profile') say('note', 'The folder "' + got.name + '" is not a Minecraft profile folder: it has no mods folder inside.' + pickHint);
    else if (got.reason === 'saved-unusable') say('note', 'The folder you picked before ("' + got.name + '") can\'t be used any more. Maybe the profile was deleted or moved.' + pickHint);
    else {
      try {
        const written = await writeFiles(got.root, files);
        say('sent', 'Sent to your game (' + got.name + '): ' + written.map((x) => x.split('/').pop()).join(', ') + '.');
        say(null, nextStep(files));
      } catch (e) {
        await forgetFolder();
        say('note', 'The files couldn\'t be written to "' + got.name + '". Maybe the profile was deleted or moved.' + pickHint);
      }
    }
    offerChange();
  };
  btn.addEventListener('click', () => send(false));
  return { btn, out };
}

function saveZip(files, name) {
  saveFile(new Blob([makeZip(files)], { type: 'application/zip' }), name);
}

function saveFile(blob, name) {
  const url = URL.createObjectURL(blob);
  const a = el('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function setup() {
  const spot = document.getElementById('test-mod-download');
  if (!spot) return;
  const btn = el('button', 'primary', 'Download the test mod');
  btn.type = 'button';
  const files = () => [{ path: TEST_MOD.path, data: TEST_MOD.code }];
  btn.addEventListener('click', () => saveZip(files(), 'test-mod.zip'));
  const sender = sendControls(files);
  const row = el('div', 'toolbar');
  if (sender) { row.append(sender.btn); btn.className = ''; }
  row.append(btn);
  spot.appendChild(row);
  if (sender) spot.appendChild(sender.out);
}

// ---------- Review page ----------

// Shows a review link's work read-only. It never reads or writes storage, so nothing saved in
// this browser changes, and it leaves the link in the address bar so reload and bookmarks work.
async function review() {
  const main = document.querySelector('main');
  const draw = async () => {
    const hash = location.hash;
    const data = hash.startsWith('#r=') ? hash.slice(3) : '';
    const result = data ? await readReviewData(data, { lessons: RULES.lessons }) : { ok: false, reason: 'empty' };
    if (location.hash !== hash) return; // a newer link arrived while this one was read
    main.textContent = '';
    main.appendChild(el('h1', null, 'Mod review'));
    if (!result.ok) {
      main.appendChild(el('p', 'note warn', result.reason === 'empty'
        ? 'Open this page from a review link. The learner makes one with "Share for review" on the home page.'
        : "This review link didn't work. Maybe part of it was cut off when it was copied. Ask for a new one."));
      return;
    }
    main.appendChild(el('p', 'lead', 'Someone shared their mod code with you to read. Lessons they changed show their code.'));
    main.appendChild(el('p', 'note', 'Reading this page changes nothing saved in this browser.'));
    const { code, done } = result.review;
    for (const L of LESSONS) {
      const art = el('article', 'review-lesson');
      art.dataset.lesson = String(L.n);
      const h = el('h2', null, 'Lesson ' + L.n + ': ' + L.title);
      if (done.includes(L.n)) h.append(' ', el('span', 'done-mark', '✓ marked done'));
      art.appendChild(h);
      if (typeof code[L.n] === 'string') art.appendChild(codeBlock(code[L.n]));
      else art.appendChild(el('p', 'small', 'Not changed from the starter code.'));
      main.appendChild(art);
    }
  };
  window.addEventListener('hashchange', draw);
  await draw();
}

function scrollBelowBar(part, bar) {
  const top = part.getBoundingClientRect().top + window.scrollY - bar.offsetHeight - 8;
  window.scrollTo(0, Math.max(0, top));
}

// An idea's longer explanation and its example (lessons, "Each idea has a Tell me more").
function ideaMore(idea, setupHref) {
  const box = el('div', 'more');
  for (const p of idea.more) box.appendChild(el('p', null)).appendChild(rich(p, setupHref));
  box.appendChild(el('p', 'example-label', 'For example:'));
  box.appendChild(codeBlock(idea.example));
  return box;
}

// lessons, "A Concepts page lists every idea": drawn from the lessons, in their order.
function concepts() {
  const main = document.querySelector('main');
  for (const L of LESSONS) {
    const sec = el('section', 'concept-lesson');
    sec.appendChild(el('h2', null, 'Lesson ' + L.n + ': ' + L.title));
    for (const idea of L.ideas) {
      const c = el('div', 'concept');
      c.appendChild(el('h3', null, idea.name));
      c.appendChild(el('p', null)).appendChild(rich(idea.text, 'setup.html'));
      const sc = el('p', 'scratch-line');
      sc.append(el('span', 'scratch-label', 'In Scratch: '), scratchBlock(idea.scratch));
      c.appendChild(sc);
      c.appendChild(ideaMore(idea, 'setup.html'));
      const go = el('p', null);
      const a = el('a', 'lesson-link', 'Learn it in lesson ' + L.n + ': ' + L.title + ' →');
      a.href = 'lessons/' + L.n + '.html#ideas';
      go.appendChild(a);
      c.appendChild(go);
      sec.appendChild(c);
    }
    main.appendChild(sec);
  }
}

// Code shown coloured, as text only: each token goes in with textContent.
function codeBlock(text) {
  const pre = el('pre', 'review-code');
  const code = el('code');
  for (const t of tokenize(text)) {
    if (t.type === 'space') code.appendChild(document.createTextNode(t.text));
    else code.appendChild(el('span', 't-' + t.type, t.text));
  }
  pre.appendChild(code);
  return pre;
}

// lessons, "Saved work follows its lesson": move work saved under the old lesson numbers,
// before anything reads it. The review page never touches storage, so it doesn't.
function nudge(n, banners) {
  // lessons, "Skipping ahead is his choice": a note, never a lock.
  if (n < 2 || !store.ok) return;
  if (store.get('mml:done:' + (n - 1)) === '1' || store.get('mml:skip:' + n) === '1') return;
  const before = LESSONS[n - 2];
  const note = el('div', 'note nudge');
  note.appendChild(document.createTextNode('Lesson ' + before.n + ' comes first: each lesson builds on the one before. '));
  const a = el('a', null, 'Go to lesson ' + before.n + ': ' + before.title);
  a.href = before.n + '.html';
  const go = el('button', 'link', 'Go on anyway');
  go.type = 'button';
  go.addEventListener('click', () => {
    store.set('mml:skip:' + n, '1');
    note.remove();
  });
  note.append(a, document.createTextNode(' or '), go);
  banners.prepend(note);
}

const body = document.body;
if ((body.dataset.page === 'home' || body.dataset.lesson) && store.ok && moveSavedWork(raw) === 'failed') store.lockWork();
if (body.dataset.page === 'home') home();
if (body.dataset.page === 'setup') setup();
if (body.dataset.page === 'review') review();
if (body.dataset.page === 'concepts') concepts();
if (body.dataset.lesson) lesson(Number(body.dataset.lesson));
