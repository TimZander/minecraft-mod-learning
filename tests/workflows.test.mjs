// Guard tests for the CI wiring (ADR 0013): previews come from TimZander/ci-recipes, pinned to
// one commit, and deploy site/ as it is; the unit tests run in their own workflow.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const wf = (name) => fs.readFileSync(new URL('../.github/workflows/' + name, import.meta.url), 'utf8');
const pins = (text) => [...text.matchAll(/TimZander\/ci-recipes\/[^@\s]+@([0-9a-f]+)/g)].map((m) => m[1]);

test('preview, branch preview and teardown pin one ci-recipes commit, as a full SHA', () => {
  const all = ['preview.yml', 'branch-preview.yml', 'preview-teardown.yml'].flatMap((f) => pins(wf(f)));
  assert.ok(all.length >= 3);
  assert.equal(new Set(all).size, 1);
  assert.match(all[0], /^[0-9a-f]{40}$/);
});

test('previews deploy site/ as it is, with an exact wrangler version and no build', () => {
  for (const f of ['preview.yml', 'branch-preview.yml']) {
    const s = wf(f);
    assert.match(s, /directory: site\n/, f);
    assert.match(s, /wrangler-version: '\d+\.\d+\.\d+'/, f);
    assert.match(s, /build-command: 'true'/, f);
    assert.doesNotMatch(s, /\n\s+steps:/, f + ' adds no steps of its own');
  }
});

test('the preview never waits for the tests', () => {
  assert.doesNotMatch(wf('preview.yml'), /needs:/);
});

test('the tests run npm test on pull requests and main, with nothing installed', () => {
  const s = wf('test.yml');
  assert.match(s, /pull_request:/);
  assert.match(s, /branches: \[main\]/);
  assert.match(s, /run: npm test/);
  assert.doesNotMatch(s, /npm (ci|install)/);
  for (const m of s.matchAll(/uses: ([^\s]+)/g)) assert.match(m[1], /@[0-9a-f]{40}$/, m[1] + ' is pinned to a SHA');
});

test('npm test runs every unit test file', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
  assert.equal(pkg.scripts.test, 'node --test tests/*.test.mjs');
});
