// Small helpers for the tests: read a store-only zip and a PNG back, with no dependencies.
import zlib from 'node:zlib';

export function readZip(bytes) {
  const buf = Buffer.from(bytes);
  // End of central directory record: last 22 bytes when there is no comment.
  const eocd = buf.length - 22;
  if (buf.readUInt32LE(eocd) !== 0x06054b50) throw new Error('no end-of-central-directory record');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  const files = [];
  for (let i = 0; i < count; i++) {
    if (buf.readUInt32LE(p) !== 0x02014b50) throw new Error('bad central directory entry');
    const method = buf.readUInt16LE(p + 10);
    const crc = buf.readUInt32LE(p + 16);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const localOffset = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const lnameLen = buf.readUInt16LE(localOffset + 26);
    const lextraLen = buf.readUInt16LE(localOffset + 28);
    if (buf.readUInt32LE(localOffset) !== 0x04034b50) throw new Error('bad local header');
    const start = localOffset + 30 + lnameLen + lextraLen;
    const data = buf.subarray(start, start + size);
    files.push({ name, method, crc, data });
    p += 46 + nameLen + extraLen + commentLen;
  }
  return files;
}

export function readPng(bytes) {
  const buf = Buffer.from(bytes);
  const sig = [137, 80, 78, 71, 13, 10, 26, 10];
  sig.forEach((b, i) => { if (buf[i] !== b) throw new Error('not a PNG'); });
  let p = 8;
  let ihdr = null;
  const idat = [];
  while (p < buf.length) {
    const len = buf.readUInt32BE(p);
    const type = buf.toString('latin1', p + 4, p + 8);
    const data = buf.subarray(p + 8, p + 8 + len);
    const crc = buf.readUInt32BE(p + 8 + len);
    if (zlib.crc32(buf.subarray(p + 4, p + 8 + len)) !== crc) throw new Error('bad chunk CRC in ' + type);
    if (type === 'IHDR') ihdr = { width: data.readUInt32BE(0), height: data.readUInt32BE(4), depth: data[8], colour: data[9] };
    if (type === 'IDAT') idat.push(data);
    p += 12 + len;
  }
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const stride = ihdr.width * 4 + 1;
  const pixels = [];
  for (let y = 0; y < ihdr.height; y++) {
    if (raw[y * stride] !== 0) throw new Error('unexpected filter type');
    for (let x = 0; x < ihdr.width; x++) {
      const o = y * stride + 1 + x * 4;
      pixels.push([raw[o], raw[o + 1], raw[o + 2], raw[o + 3]]);
    }
  }
  return { ...ihdr, pixels };
}
