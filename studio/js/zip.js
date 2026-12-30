/* A tiny ZIP writer: stores files as they are (PNG is already compressed). */
(function (root) {
  'use strict';
  const T = new Uint32Array(256).map((_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
  const crc = b => { let c = ~0; for (let i = 0; i < b.length; i++) c = T[(c ^ b[i]) & 255] ^ (c >>> 8); return ~c >>> 0; };
  root.makeZip = files => {
    const parts = [], dir = []; let at = 0; const d = new Date(), tm = d.getHours() << 11 | d.getMinutes() << 5 | d.getSeconds() >> 1, dt = d.getFullYear() - 1980 << 9 | d.getMonth() + 1 << 5 | d.getDate();
    for (const f of files) {
      const name = new TextEncoder().encode(f.name), sum = crc(f.data), head = (sig, extra) => { const v = new DataView(new ArrayBuffer(sig === 0x04034b50 ? 30 : 46)); let o = 0; const w2 = x => { v.setUint16(o, x, true); o += 2; }, w4 = x => { v.setUint32(o, x, true); o += 4; }; w4(sig); if (extra) w2(20); w2(20); w2(0x0800); w2(0); w2(tm); w2(dt); w4(sum); w4(f.data.length); w4(f.data.length); w2(name.length); w2(0); if (extra) { w2(0); w2(0); w2(0); w4(0); w4(at); } return new Uint8Array(v.buffer); };
      dir.push(head(0x02014b50, true), name); const h = head(0x04034b50); parts.push(h, name, f.data); at += h.length + name.length + f.data.length;
    }
    const size = dir.reduce((a, b) => a + b.length, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, size, true); e.setUint32(16, at, true);
    return new Blob([...parts, ...dir, new Uint8Array(e.buffer)], { type: 'application/zip' });
  };
})(typeof self !== 'undefined' ? self : globalThis);
