// Draws the site's own pixel-art textures from the text pictures below and writes them as
// 16x16 PNGs. Run: node tools/draw-textures.mjs. The PNGs are committed; this script is how
// they were made, so they can be redrawn.
import fs from 'node:fs';
import { encodePng } from '../site/js/painter-core.js';

const RUBY = {
  colours: { K: '#5c0a14', D: '#8e1023', R: '#d01c32', L: '#f04a5c', W: '#ffd0d6' },
  rows: [
    '................',
    '................',
    '....KKKKKKKK....',
    '...KLLWLRRRDK...',
    '..KLWWLRRRRDDK..',
    '.KLLLLRRRRRDDDK.',
    '.KKKKKKKKKKKKKK.',
    '.KRRLRRRRRRDDDK.',
    '..KRLRRRRRRDDK..',
    '...KRLRRRRDDK...',
    '....KRRRRRDK....',
    '.....KRRRDK.....',
    '......KRDK......',
    '.......KK.......',
    '................',
    '................',
  ],
};

function painting(pic) {
  if (pic.rows.length !== 16 || pic.rows.some((r) => r.length !== 16)) throw new Error('rows must be 16 x 16');
  return pic.rows.join('').split('').map((ch) => (ch === '.' ? null : pic.colours[ch]));
}

const out = new URL('../site/lessons/assets/ruby.png', import.meta.url);
fs.writeFileSync(out, encodePng(painting(RUBY)));
console.log('wrote', out.pathname);
