// share-links: "A lesson's work can be shared as a link", "Broken links fail safely",
// "Shared code is shown, never run".
import test from 'node:test';
import assert from 'node:assert/strict';
import zlib from 'node:zlib';
import crypto from 'node:crypto';
import { makeShareData, readShareData, LINK_LIMIT, DATA_LIMIT } from '../site/js/share.js';

const opts = (lesson) => ({ lesson, textures: ['item/diamond', 'block/dirt'] });
const b64url = (buf) => Buffer.from(buf).toString('base64url');

test('limits are the ones the spec states', () => {
  assert.equal(LINK_LIMIT, 16000);
  assert.equal(DATA_LIMIT, 64000);
});

test('round trip: code comes back exactly, in base64url', async () => {
  const code = "PlayerEvents.loggedIn(event => {\n  event.player.tell('Héllo <b>&</b> 🙂')\n})\n";
  const made = await makeShareData({ lesson: 4, code });
  assert.equal(made.ok, true);
  assert.match(made.data, /^[A-Za-z0-9_-]+$/);
  const back = await readShareData(made.data, opts(4));
  assert.deepEqual(back, { ok: true, work: { lesson: 4, code } });
});

test('round trip with a texture and painting', async () => {
  const painting = new Array(256).fill(null);
  painting[7] = '#ff8800';
  const made = await makeShareData({ lesson: 7, code: 'x', texture: 'item/diamond', painting });
  const back = await readShareData(made.data, opts(7));
  assert.equal(back.ok, true);
  assert.equal(back.work.texture, 'item/diamond');
  assert.deepEqual(back.work.painting, painting);
});

test('a link without a painting carries no painting', async () => {
  const made = await makeShareData({ lesson: 7, code: 'x', texture: 'block/dirt' });
  const back = await readShareData(made.data, opts(7));
  assert.equal(back.ok, true);
  assert.equal(back.work.texture, 'block/dirt');
  assert.equal('painting' in back.work, false);
});

test('HTML in the code stays text', async () => {
  const code = '<img src=x onerror=alert(1)><script>alert(2)</script>';
  const made = await makeShareData({ lesson: 1, code });
  const back = await readShareData(made.data, opts(1));
  assert.equal(back.work.code, code);
});

test('too big to share: no link is made', async () => {
  // Random text does not compress, so this passes the link limit.
  const code = crypto.randomBytes(18000).toString('base64');
  const made = await makeShareData({ lesson: 2, code });
  assert.deepEqual(made, { ok: false, reason: 'too-big' });
});

test('broken links are refused', async () => {
  const good = (await makeShareData({ lesson: 3, code: "event.create('ruby')" })).data;
  const cases = {
    'cut off': good.slice(0, Math.floor(good.length / 2)),
    'not base64url': 'abc$%^&*',
    'empty': '',
    'garbage bytes': b64url(Buffer.from([1, 2, 3, 4, 5, 6, 7, 8])),
    'not JSON': b64url(zlib.deflateRawSync('hello there')),
    'JSON but not an object': b64url(zlib.deflateRawSync('[1,2,3]')),
    'code is not text': b64url(zlib.deflateRawSync(JSON.stringify({ v: 1, lesson: 3, code: 5 }))),
    'unknown version': b64url(zlib.deflateRawSync(JSON.stringify({ v: 2, lesson: 3, code: 'x' }))),
  };
  for (const [name, data] of Object.entries(cases)) {
    const r = await readShareData(data, opts(3));
    assert.equal(r.ok, false, name);
  }
});

test('a link for another lesson is refused', async () => {
  const made = await makeShareData({ lesson: 5, code: 'x' });
  assert.deepEqual(await readShareData(made.data, opts(2)), { ok: false, reason: 'wrong-lesson' });
});

test('a link over the link limit is refused before decoding', async () => {
  assert.deepEqual(await readShareData('A'.repeat(LINK_LIMIT + 1), opts(1)), { ok: false, reason: 'too-long' });
});

test('a small link that inflates past the data limit is refused', async () => {
  const huge = JSON.stringify({ v: 1, lesson: 1, code: 'a'.repeat(5000000) });
  const data = b64url(zlib.deflateRawSync(huge, { level: 9 }));
  assert.ok(data.length <= LINK_LIMIT, 'the attack link itself is small: ' + data.length);
  const t = Date.now();
  assert.deepEqual(await readShareData(data, opts(1)), { ok: false, reason: 'too-big' });
  assert.ok(Date.now() - t < 2000, 'stops early');
});

test('bad paintings and unknown textures are refused', async () => {
  const enc = (o) => b64url(zlib.deflateRawSync(JSON.stringify(o)));
  const ok256 = new Array(256).fill(null);
  const bad = {
    'short painting': { v: 1, lesson: 7, code: 'x', texture: 'item/diamond', painting: [null] },
    'bad colour': { v: 1, lesson: 7, code: 'x', texture: 'item/diamond', painting: ok256.map((c, i) => (i === 3 ? 'red' : c)) },
    'html colour': { v: 1, lesson: 7, code: 'x', texture: 'item/diamond', painting: ok256.map((c, i) => (i === 3 ? '#fff"><img>' : c)) },
    'unknown texture': { v: 1, lesson: 7, code: 'x', texture: '../../../evil', painting: ok256 },
    'painting with no texture': { v: 1, lesson: 7, code: 'x', painting: ok256 },
  };
  for (const [name, o] of Object.entries(bad)) {
    assert.equal((await readShareData(enc(o), opts(7))).ok, false, name);
  }
});

test('lessons without a painter accept no texture or painting', async () => {
  const { LESSONS } = await import('../site/lessons/lessons.js');
  const { shareTextures, TEXTURE_CHOICES } = await import('../site/js/painter-core.js');
  for (const l of LESSONS) {
    assert.deepEqual(shareTextures(l), l.painter ? TEXTURE_CHOICES.map((c) => c.texture) : [], 'lesson ' + l.n);
  }
  const painting = new Array(256).fill(null);
  painting[0] = '#ffffff';
  const made = await makeShareData({ lesson: 4, code: 'x', texture: 'item/diamond', painting });
  const r = await readShareData(made.data, { lesson: 4, textures: shareTextures(LESSONS[3]) });
  assert.equal(r.ok, false);
});

// share-links: "All changed lessons can be shared for review", "A review link has a size limit",
// "Broken review links fail safely", "Review code is shown, never run".
import { makeReviewData, readReviewData } from '../site/js/share.js';

const REVIEW = { lessons: [1, 2, 3, 4, 5, 6, 7] };
const encode = (obj) => b64url(zlib.deflateRawSync(JSON.stringify(obj)));

test('review round trip: changed lessons and done marks come back exactly', async () => {
  const code = { 1: "PlayerEvents.loggedIn(e => e.player.tell('Hé <b>'))", 3: '// item' };
  const made = await makeReviewData({ code, done: [1] });
  assert.equal(made.ok, true);
  assert.match(made.data, /^[A-Za-z0-9_-]+$/);
  const back = await readReviewData(made.data, REVIEW);
  assert.deepEqual(back, { ok: true, review: { code, done: [1] } });
});

test('a review link holds no name or paintings', async () => {
  const made = await makeReviewData({ code: { 1: 'x' }, done: [], name: 'Alex', paintings: { 'item/diamond': [] } });
  const text = zlib.inflateRawSync(Buffer.from(made.data, 'base64url')).toString();
  assert.doesNotMatch(text, /Alex|diamond/);
});

test('no changed lesson: no review link', async () => {
  assert.deepEqual(await makeReviewData({ code: {}, done: [1, 2] }), { ok: false, reason: 'nothing' });
});

test('a review link over 16,000 characters is not made', async () => {
  const code = { 1: crypto.randomBytes(15000).toString('hex') };
  assert.deepEqual(await makeReviewData({ code, done: [] }), { ok: false, reason: 'too-big' });
});

const badReviews = {
  'cut off': async () => (await makeReviewData({ code: { 1: 'hello there '.repeat(20) }, done: [] })).data.slice(0, -10),
  'broken base64': async () => '%%not-base64!!',
  'empty': async () => '',
  'over 16,000 characters': async () => 'A'.repeat(16001),
  'decodes to over 64,000 characters': async () => encode({ v: 1, kind: 'review', code: { 1: 'a'.repeat(70000) }, done: [] }),
  'a lesson share link instead': async () => (await makeShareData({ lesson: 1, code: 'x' })).data,
  'lesson 99': async () => encode({ v: 1, kind: 'review', code: { 99: 'x' }, done: [] }),
  '__proto__ as a lesson': async () => b64url(zlib.deflateRawSync('{"v":1,"kind":"review","code":{"__proto__":"x"},"done":[]}')),
  'code that is not text': async () => encode({ v: 1, kind: 'review', code: { 1: { a: 1 } }, done: [] }),
  'done mark that is not a lesson number': async () => encode({ v: 1, kind: 'review', code: { 1: 'x' }, done: ['1'] }),
  'done mark for lesson 99': async () => encode({ v: 1, kind: 'review', code: { 1: 'x' }, done: [99] }),
  'no lessons at all': async () => encode({ v: 1, kind: 'review', code: {}, done: [] }),
};
for (const [name, make] of Object.entries(badReviews)) {
  test('review link refused: ' + name, async () => {
    const back = await readReviewData(await make(), REVIEW);
    assert.equal(back.ok, false);
  });
}

test('HTML in review code comes back as the same text', async () => {
  const evil = '<img src=x onerror=alert(1)>';
  const back = await readReviewData(encode({ v: 1, kind: 'review', code: { 2: evil }, done: [] }), REVIEW);
  assert.equal(back.review.code[2], evil);
});
