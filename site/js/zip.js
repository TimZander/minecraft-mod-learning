// A tiny zip writer. Files are stored, not compressed: lesson files are a few KB, so
// compression would not help, and storing keeps this short enough to read.
// Format: PKWARE APPNOTE.TXT, sections 4.3.7 (local header), 4.3.12 (central directory)
// and 4.3.16 (end of central directory).

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

const toBytes = (data) => (typeof data === 'string' ? new TextEncoder().encode(data) : data);

// files: [{ path: 'kubejs/server_scripts/a.js', data: string | Uint8Array }]
// Returns the zip as a Uint8Array.
export function makeZip(files) {
  const enc = new TextEncoder();
  const entries = files.map((f) => {
    const data = toBytes(f.data);
    return { name: enc.encode(f.path), data, crc: crc32(data) };
  });
  let size = 22;
  for (const e of entries) size += 30 + e.name.length + e.data.length + 46 + e.name.length;
  const out = new Uint8Array(size);
  const view = new DataView(out.buffer);
  let p = 0;
  const u16 = (v) => { view.setUint16(p, v, true); p += 2; };
  const u32 = (v) => { view.setUint32(p, v >>> 0, true); p += 4; };
  const bytes = (b) => { out.set(b, p); p += b.length; };
  // DOS date and time for 2024-01-01 00:00, so the same files always give the same zip.
  const DOS_TIME = 0;
  const DOS_DATE = ((2024 - 1980) << 9) | (1 << 5) | 1;
  const FLAG_UTF8 = 0x0800;

  for (const e of entries) {
    e.offset = p;
    u32(0x04034b50); u16(20); u16(FLAG_UTF8); u16(0); u16(DOS_TIME); u16(DOS_DATE);
    u32(e.crc); u32(e.data.length); u32(e.data.length); u16(e.name.length); u16(0);
    bytes(e.name); bytes(e.data);
  }
  const cdStart = p;
  for (const e of entries) {
    u32(0x02014b50); u16(20); u16(20); u16(FLAG_UTF8); u16(0); u16(DOS_TIME); u16(DOS_DATE);
    u32(e.crc); u32(e.data.length); u32(e.data.length); u16(e.name.length); u16(0); u16(0);
    u16(0); u16(0); u32(0); u32(e.offset);
    bytes(e.name);
  }
  const cdSize = p - cdStart;
  u32(0x06054b50); u16(0); u16(0); u16(entries.length); u16(entries.length);
  u32(cdSize); u32(cdStart); u16(0);
  return out;
}
