// The code box: a <textarea> with see-through text laid exactly over a <pre> that shows the
// same text coloured, plus line numbers. The colours come from tokenize(); each token's text
// goes into a <span> with textContent, so code is always shown as text, never as HTML.
import { tokenize } from './highlight.js';

const el = (tag, cls) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  return e;
};

export function createPlainEditor(parent, { value, label, onChange }) {
  const wrap = el('div', 'editor');
  const gutter = el('div', 'gutter');
  gutter.setAttribute('aria-hidden', 'true');
  const area = el('div', 'code-area');
  const pre = el('pre', 'highlight');
  pre.setAttribute('aria-hidden', 'true');
  const code = el('code');
  pre.appendChild(code);
  const ta = el('textarea', 'code-input');
  ta.spellcheck = false;
  ta.autocapitalize = 'off';
  ta.setAttribute('autocomplete', 'off');
  ta.setAttribute('autocorrect', 'off');
  ta.setAttribute('wrap', 'off');
  ta.setAttribute('aria-label', label || 'Code');
  area.append(pre, ta);
  wrap.append(gutter, area);
  parent.appendChild(wrap);

  let errorLine = null;
  let escaped = false;

  function paint() {
    const text = ta.value;
    code.textContent = '';
    const frag = document.createDocumentFragment();
    for (const t of tokenize(text)) {
      if (t.type === 'space') {
        frag.appendChild(document.createTextNode(t.text));
      } else {
        const s = el('span', 't-' + t.type);
        s.textContent = t.text;
        frag.appendChild(s);
      }
    }
    // A last empty line still needs height.
    frag.appendChild(document.createTextNode(text.endsWith('\n') || text === '' ? ' ' : ''));
    code.appendChild(frag);

    const lines = text.split('\n').length;
    gutter.textContent = '';
    for (let i = 1; i <= lines; i++) {
      const n = el('div', i === errorLine ? 'ln error' : 'ln');
      n.textContent = String(i);
      gutter.appendChild(n);
    }
    // Size the textarea to its text, so the box grows instead of scrolling inside itself.
    ta.style.height = 'auto';
    ta.style.width = 'auto';
    ta.style.height = ta.scrollHeight + 'px';
    ta.style.width = Math.max(area.clientWidth, ta.scrollWidth) + 'px';
    pre.style.height = ta.style.height;
    pre.style.width = ta.style.width;
  }

  ta.addEventListener('input', () => {
    paint();
    if (onChange) onChange(ta.value);
  });
  ta.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      // After Escape, Tab leaves the box (for keyboard users).
      escaped = true;
      return;
    }
    if (e.key === 'Tab' && !e.shiftKey && !escaped && !e.ctrlKey && !e.altKey && !e.metaKey) {
      e.preventDefault();
      ta.setRangeText('  ', ta.selectionStart, ta.selectionEnd, 'end');
      ta.dispatchEvent(new Event('input'));
      return;
    }
    escaped = false;
  });
  ta.addEventListener('blur', () => { escaped = false; });
  window.addEventListener('resize', paint);

  ta.value = value;
  paint();

  return {
    get value() { return ta.value; },
    set value(v) {
      ta.value = v;
      paint();
      if (onChange) onChange(v);
    },
    setErrorLine(n) {
      if (n !== errorLine) {
        errorLine = n;
        paint();
      }
    },
    textarea: ta,
  };
}
