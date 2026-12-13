// Draws the home page and the lesson pages, and wires up the editor, Download, Share, done
// marks and the name. All text goes into the page with textContent, never as HTML.
import { LESSONS, TEST_MOD } from '../lessons/lessons.js';
import { store } from './storage.js';
import { createEditor } from './editor.js';
import { checkSyntax, rhinoWarnings } from './check.js';
import { makeZip } from './zip.js';
import { makeShareData, readShareData } from './share.js';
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
  for (const li of document.querySelectorAll('[data-lesson-item]')) {
    const n = li.getAttribute('data-lesson-item');
    if (store.get('mml:done:' + n) === '1') {
      li.classList.add('done');
      li.appendChild(el('span', 'done-mark', '✓ done'));
    }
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
  nav.append(homeLink, el('span', null, ' · Lesson ' + n + ' of ' + LESSONS.length));
  main.appendChild(nav);
  main.appendChild(el('h1', null, 'Lesson ' + n + ': ' + L.title));
  const banners = el('div', 'banners');
  main.appendChild(banners);
  storageNote(banners);

  const section = (heading, cls) => {
    const s = el('section', cls);
    s.appendChild(el('h2', null, heading));
    main.appendChild(s);
    return s;
  };

  const goal = section('Goal', 'goal');
  goal.appendChild(el('p', null)).appendChild(rich(L.goal, setupHref));

  const ideas = section(L.ideas.length === 1 ? 'New idea' : 'New ideas', 'ideas');
  for (const idea of L.ideas) {
    const card = el('div', 'idea');
    card.appendChild(el('h3', null, idea.name));
    card.appendChild(el('p', null)).appendChild(rich(idea.text, setupHref));
    const sc = el('p', 'scratch-line');
    sc.append(el('span', 'scratch-label', 'In Scratch: '), scratchBlock(idea.scratch));
    card.appendChild(sc);
    ideas.appendChild(card);
  }

  const how = section('How it works', 'explanation');
  for (const p of L.explanation) how.appendChild(el('p', null)).appendChild(rich(p, setupHref));

  // The code, its editor and its buttons.
  const codeSec = section('The code', 'code');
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
    try {
      await navigator.clipboard.writeText(link);
      shareOut.appendChild(el('p', 'note good', 'Link copied! Paste it to a friend.'));
    } catch (e) {
      shareOut.appendChild(el('p', 'note', "Couldn't copy the link by itself. Copy it from this box:"));
      const box = el('input', 'share-link');
      box.type = 'text';
      box.readOnly = true;
      box.value = link;
      box.setAttribute('aria-label', 'Share link');
      shareOut.appendChild(box);
      box.focus();
      box.select();
    }
  });

  const steps = section('Try it in the game', 'steps');
  const ol = el('ol');
  for (const s of L.steps) ol.appendChild(el('li', null)).appendChild(rich(s, setupHref));
  steps.appendChild(ol);

  const ch = section('Challenge', 'challenge');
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

  runCheck(editor.value);
  openShareLink(n, editor, painter, banners, codeKey);
  // A link pasted into a tab already on this lesson only changes the part after "#".
  window.addEventListener('hashchange', () => openShareLink(n, editor, painter, banners, codeKey));
}

// A share link: "#s=<data>". Always ask before loading, and always take it off the address
// bar afterwards, so reloading doesn't ask again.
async function openShareLink(n, editor, painter, banners, codeKey) {
  if (!location.hash.startsWith('#s=')) return;
  const data = location.hash.slice(3);
  history.replaceState(null, '', location.pathname + location.search);
  const result = await readShareData(data, { lesson: n, textures: shareTextures(LESSONS.find((l) => l.n === n)) });
  if (!result.ok) {
    const why = result.reason === 'wrong-lesson' ? ' It was made on a different lesson.' : '';
    banners.appendChild(el('p', 'note warn', "This share link didn't work." + why + " Your code wasn't changed."));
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
        say(null, nextStep(written));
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
  const url = URL.createObjectURL(new Blob([makeZip(files)], { type: 'application/zip' }));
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

const body = document.body;
if (body.dataset.page === 'home') home();
if (body.dataset.page === 'setup') setup();
if (body.dataset.lesson) lesson(Number(body.dataset.lesson));
