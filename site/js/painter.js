// The pixel painter for "Repaint Minecraft" (ADR 0008). Draws a 16x16 grid on a <canvas>;
// clicking or dragging paints cells. Paintings are kept per choice in storage.
import { TEXTURE_CHOICES, SIZE, COLOUR, blankPainting, isKept, isPainting } from './painter-core.js';
import { store } from './storage.js';

export const PALETTE = [
  '#000000', '#ffffff', '#7f7f7f', '#c6c6c6', '#5a3a1a', '#8b5a2b', '#d01c32', '#ff8c1a',
  '#ffd83d', '#3cb043', '#1e6b2a', '#3dd6d0', '#2f6fdd', '#1b2a6b', '#8e44ad', '#ff7fbf',
];
const CELL = 20;

const el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

function loadPainting(texture) {
  try {
    const p = JSON.parse(store.get('mml:paint:' + texture));
    return isPainting(p) ? p : null;
  } catch (e) {
    return null;
  }
}

export function createPainter(parent, { onChange } = {}) {
  // Every choice's painting, kept in memory too, so the page works even with storage blocked.
  const paintings = {};
  for (const c of TEXTURE_CHOICES) {
    const p = loadPainting(c.texture);
    if (p && isKept(p)) paintings[c.texture] = p;
  }
  const last = store.get('mml:paint-last');
  let choice = TEXTURE_CHOICES.find((c) => c.texture === last) || TEXTURE_CHOICES[0];
  let colour = PALETTE[6];
  let erasing = false;

  const box = el('div', 'painter');
  const pickLabel = el('label', 'painter-pick');
  pickLabel.append(el('span', null, 'What to repaint: '));
  const select = el('select');
  for (const c of TEXTURE_CHOICES) {
    const o = el('option', null, c.name + (c.texture.startsWith('block/') ? ' (block)' : ''));
    o.value = c.texture;
    select.appendChild(o);
  }
  pickLabel.appendChild(select);
  const title = el('h3', 'painter-title');
  const idLine = el('p', 'painter-id');
  const canvas = el('canvas', 'painter-grid');
  canvas.width = SIZE * CELL;
  canvas.height = SIZE * CELL;
  canvas.setAttribute('role', 'img');
  const ctx = canvas.getContext('2d');

  const tools = el('div', 'painter-tools');
  const swatches = el('div', 'swatches');
  const swatchButtons = PALETTE.map((c) => {
    const b = el('button', 'swatch');
    b.type = 'button';
    b.style.background = c;
    b.setAttribute('aria-label', 'Colour ' + c);
    b.addEventListener('click', () => pickColour(c));
    swatches.appendChild(b);
    return b;
  });
  const pickerLabel = el('label', 'picker');
  pickerLabel.append(el('span', null, 'Any colour: '));
  const picker = el('input');
  picker.type = 'color';
  picker.value = colour;
  picker.addEventListener('input', () => pickColour(picker.value));
  pickerLabel.appendChild(picker);
  const eraser = el('button', 'tool', 'Eraser');
  eraser.type = 'button';
  eraser.addEventListener('click', () => { erasing = !erasing; showTool(); });
  const fill = el('button', 'tool', 'Fill all');
  fill.type = 'button';
  fill.addEventListener('click', () => {
    const p = current().map(() => (erasing ? null : colour));
    setPainting(p);
  });
  const clear = el('button', 'tool danger', 'Clear');
  clear.type = 'button';
  clear.addEventListener('click', () => {
    if (window.confirm('Clear your ' + choice.name + ' painting? It will be gone for good.')) setPainting(blankPainting());
  });
  tools.append(swatches, pickerLabel, eraser, fill, clear);
  box.append(pickLabel, title, idLine, canvas, tools);
  parent.appendChild(box);

  function current() {
    return paintings[choice.texture] ? paintings[choice.texture].slice() : blankPainting();
  }

  function setPainting(p, opts) {
    if (isKept(p)) {
      paintings[choice.texture] = p;
      store.set('mml:paint:' + choice.texture, JSON.stringify(p));
    } else {
      delete paintings[choice.texture];
      store.remove('mml:paint:' + choice.texture);
    }
    draw();
    if (onChange && !(opts && opts.quiet)) onChange();
  }

  function pickColour(c) {
    if (!COLOUR.test(c)) return;
    colour = c;
    erasing = false;
    picker.value = c;
    showTool();
  }

  function showTool() {
    eraser.setAttribute('aria-pressed', String(erasing));
    swatchButtons.forEach((b, i) => b.setAttribute('aria-pressed', String(!erasing && PALETTE[i] === colour)));
  }

  function draw() {
    const p = current();
    for (let y = 0; y < SIZE; y++) {
      for (let x = 0; x < SIZE; x++) {
        const c = p[y * SIZE + x];
        if (c) {
          ctx.fillStyle = c;
          ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
        } else {
          // See-through: a checkerboard.
          for (let k = 0; k < 4; k++) {
            ctx.fillStyle = (k === 0 || k === 3) ? '#ffffff' : '#d8d8d8';
            ctx.fillRect(x * CELL + (k % 2) * (CELL / 2), y * CELL + Math.floor(k / 2) * (CELL / 2), CELL / 2, CELL / 2);
          }
        }
      }
    }
    ctx.strokeStyle = 'rgba(0,0,0,0.15)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= SIZE; i++) {
      ctx.beginPath(); ctx.moveTo(i * CELL + 0.5, 0); ctx.lineTo(i * CELL + 0.5, SIZE * CELL); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i * CELL + 0.5); ctx.lineTo(SIZE * CELL, i * CELL + 0.5); ctx.stroke();
    }
    canvas.setAttribute('aria-label', 'Painting grid for ' + choice.name);
  }

  function choose(texture) {
    const c = TEXTURE_CHOICES.find((x) => x.texture === texture);
    if (!c) return;
    choice = c;
    select.value = c.texture;
    store.set('mml:paint-last', c.texture);
    title.textContent = c.name;
    idLine.textContent = 'ID: ' + c.id;
    draw();
  }

  // Painting with the pointer: click, or hold and drag.
  let down = false;
  let stroke = null;
  function cellAt(e) {
    const r = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * SIZE);
    const y = Math.floor(((e.clientY - r.top) / r.height) * SIZE);
    return x >= 0 && x < SIZE && y >= 0 && y < SIZE ? y * SIZE + x : -1;
  }
  function paintAt(e) {
    const i = cellAt(e);
    if (i < 0) return;
    const value = erasing ? null : colour;
    if (stroke[i] === value) return;
    stroke[i] = value;
    setPainting(stroke.slice(), { quiet: true });
  }
  canvas.addEventListener('pointerdown', (e) => {
    down = true;
    stroke = current();
    canvas.setPointerCapture(e.pointerId);
    paintAt(e);
  });
  canvas.addEventListener('pointermove', (e) => { if (down) paintAt(e); });
  const end = () => {
    if (down && onChange) onChange();
    down = false;
  };
  canvas.addEventListener('pointerup', end);
  canvas.addEventListener('pointercancel', end);
  select.addEventListener('change', () => choose(select.value));

  showTool();
  choose(choice.texture);

  return {
    get texture() { return choice.texture; },
    get painting() { return paintings[choice.texture] ? paintings[choice.texture].slice() : null; },
    paintings() { return Object.assign({}, paintings); },
    // Loads a shared painting for a texture, replacing the learner's own for that choice.
    load(texture, painting) {
      choose(texture);
      if (painting) setPainting(painting.slice());
    },
  };
}
