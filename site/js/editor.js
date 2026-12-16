// The code box (script-editor), on CodeMirror 5 (ADR 0026), copied into site/vendor/codemirror/
// and loaded by the lesson pages before app.js. Code is only ever text in CodeMirror.
// Brackets pair up the way the syntax check reads them (check.js pairBrackets), so the marks and
// the check's message agree; CodeMirror's own matchbrackets addon isn't used.
// Without CodeMirror (its file failed to load), the earlier code box is used instead.
import { createPlainEditor } from './editor-plain.js';
import { pairBrackets, matchAt } from './check.js';

const RAINBOW = 4; // depth colours, cycled

export function createEditor(parent, { value, label, onChange }) {
  const CM = window.CodeMirror;
  if (!CM) return createPlainEditor(parent, { value, label, onChange });

  const wrap = document.createElement('div');
  wrap.className = 'editor cm-editor';
  parent.appendChild(wrap);

  // After Escape, Tab leaves the box (for keyboard users), as in the earlier code box.
  let escaped = false;
  const cm = CM(wrap, {
    value,
    mode: 'javascript',
    lineNumbers: true,
    indentUnit: 2,
    tabSize: 2,
    indentWithTabs: false,
    // "Typing keeps his layout": Enter copies the line's indent, and nothing else moves code.
    smartIndent: false,
    electricChars: false,
    configureMouse: () => ({ addNew: false }),
    viewportMargin: Infinity,
    screenReaderLabel: label || 'Code',
    // CodeMirror's default keys stay, but no single key deletes a whole line.
    extraKeys: { Tab: (ed) => ed.replaceSelection('  '), 'Ctrl-D': false, 'Cmd-D': false },
  });
  // A Tab after Escape, and Shift-Tab, are left to the browser, which moves the focus.
  // (CodeMirror.Pass would only hand them to CodeMirror's next keymap.)
  cm.on('keydown', (ed, e) => {
    if (e.key === 'Tab' && (escaped || e.shiftKey)) {
      e.codemirrorIgnore = true;
      escaped = false;
      return;
    }
    escaped = e.key === 'Escape';
  });
  cm.on('blur', () => { escaped = false; });

  const range = (at) => [cm.posFromIndex(at), cm.posFromIndex(at + 1)];

  // "Brackets are coloured by how deeply they are nested".
  let rainbow = [];
  const drawRainbow = () => cm.operation(() => {
    for (const m of rainbow) m.clear();
    rainbow = [];
    for (const b of pairBrackets(cm.getValue())) {
      if (b.partner === null) continue;
      const [from, to] = range(b.at);
      rainbow.push(cm.markText(from, to, { className: 'cm-rb-' + (b.depth % RAINBOW) }));
    }
  });

  // "Matching brackets and quote marks are shown", and the no-partner mark.
  let marks = [];
  const drawMarks = () => cm.operation(() => {
    for (const m of marks) m.clear();
    marks = [];
    if (!cm.hasFocus() || cm.somethingSelected()) return;
    for (const m of matchAt(cm.getValue(), cm.indexFromPos(cm.getCursor()))) {
      const [from, to] = range(m.at);
      marks.push(cm.markText(from, to, { className: m.kind === 'pair' ? 'cm-pair' : 'cm-nopair' }));
    }
  });

  cm.on('change', () => {
    drawRainbow();
    if (onChange) onChange(cm.getValue());
  });
  cm.on('cursorActivity', drawMarks);
  cm.on('focus', drawMarks);
  cm.on('blur', drawMarks);
  drawRainbow();

  // The syntax check's line mark. setValue and edits drop or move line classes, so it is
  // cleared from every line and put back on each call, not only when the line changes.
  let errorLine = null;
  const drawErrorLine = () => cm.operation(() => {
    cm.eachLine((h) => cm.removeLineClass(h, 'wrap', 'error-line'));
    if (errorLine !== null && errorLine - 1 < cm.lineCount()) cm.addLineClass(errorLine - 1, 'wrap', 'error-line');
  });
  return {
    get value() { return cm.getValue(); },
    set value(v) { cm.setValue(v); },
    setErrorLine(n) {
      errorLine = n;
      drawErrorLine();
    },
    cm,
  };
}
