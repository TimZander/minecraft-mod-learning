// script-editor: "The code box runs on CodeMirror 5, copied into the site". The copy is exactly
// CodeMirror 5.65.21's files, with its licence, and every lesson page loads it from the site.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';

const dir = new URL('../site/vendor/codemirror/', import.meta.url);
const SHA256 = {
  'codemirror.js': 'e98aac5ffa07bae58acd4ff07c4293059f8921c0ae0eba506929d8c6f41c9288',
  'codemirror.css': 'eb494ea972d2661ef86f7f6ac656dd6786d721e49c9c1b46e1eb967e4b6f9bf3',
  'javascript.js': '1311c73c66308ba6f78512b4c2e770a6900c80c3629683763329668ee6111163',
  'LICENSE.txt': '168a4becc968f5001e2ee2e0291b6e4daabafc1894a11ade1e11d56e96096e07',
};

test('the CodeMirror copy is unchanged, with its MIT licence', () => {
  for (const [name, sum] of Object.entries(SHA256)) {
    const got = crypto.createHash('sha256').update(fs.readFileSync(new URL(name, dir))).digest('hex');
    assert.equal(got, sum, name);
  }
  assert.match(fs.readFileSync(new URL('LICENSE.txt', dir), 'utf8'), /^MIT License/);
  assert.match(fs.readFileSync(new URL('README.txt', dir), 'utf8'), /5\.65\.21/);
});

test('every lesson page loads CodeMirror from the site, before app.js', () => {
  for (let n = 1; n <= 10; n++) {
    const html = fs.readFileSync(new URL('../site/lessons/' + n + '.html', import.meta.url), 'utf8');
    const css = html.indexOf('<link rel="stylesheet" href="../vendor/codemirror/codemirror.css">');
    const cm = html.indexOf('<script src="../vendor/codemirror/codemirror.js"></script>');
    const js = html.indexOf('<script src="../vendor/codemirror/javascript.js"></script>');
    const app = html.indexOf('<script type="module" src="../js/app.js"></script>');
    assert.ok(css > 0 && cm > 0 && js > cm && app > js, 'lesson ' + n);
  }
});
