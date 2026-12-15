/* Dialog 11 firmware modder: core functions (browser and Node).
 *
 * Everything runs locally. Firmware is never part of this repository: the
 * user supplies original EPROM images, they are recognised by SHA-256 and
 * patched in memory. Only payloads written for this project are embedded.
 */
(function (root) {
  'use strict';

  // ---------------------------------------------------------------- known chips
  const KNOWN = {
    // NPP-04 bank 0x100000..0x17FFFF, lane = byte position in each 32-bit word
    'ccc8f232acab140380e57d2c32a04a635c2400dd76e26b121b5aefaa10dc0d3c': { id: 'NPP_I', board: 'NPP-04', chip: 'I', ic: 'IC78', name: 'IC78I-44209-451-07.BIN', lane: 3 },
    '976a9405c6fcd75a7a9bc138e266bfb2df09abcb75beef7f5e5597a540163a46': { id: 'NPP_K', board: 'NPP-04', chip: 'K', ic: 'IC79', name: 'IC79K-44209-451-07.BIN', lane: 2 },
    '7b4d41edb306039ec2a7ffe36554f04356fa95ea718cbde8e867edac272ad507': { id: 'NPP_L', board: 'NPP-04', chip: 'L', ic: 'IC77', name: 'IC77L-44209-451-07.BIN', lane: 1 },
    'f2abbfd4e34385ec5c86534c313032ba0e7a67f17f5f2f2176b1f28cdba2768b': { id: 'NPP_M', board: 'NPP-04', chip: 'M', ic: 'IC80', name: 'IC80M-44209-451-07.BIN', lane: 0 },
    // NSI-02 bank 0x80000..0x9FFFF: IC52B = even bytes, IC51A = odd bytes
    'b3b160705b177ce54c56babf6a6e6cf339216e63b302de9b1ca8c9d8403e82d8': { id: 'NSI_A', board: 'NSI-02', chip: 'A', ic: 'IC51', name: 'IC51A_44209-424-08.BIN' },
    '758a2fdf813853fe709007b8e6fcdbb0bb8043e7d530d09d6798a022369e3c47': { id: 'NSI_B', board: 'NSI-02', chip: 'B', ic: 'IC52', name: 'IC52B_44209-424-08.BIN' },
  };
  // other original 7.07 chips: recognised, not needed by any mod
  const OTHER = { "0d776b0dd6cf1828a27d93823a35c46ff56bab6e8d94d1a7df936c0748cdd0a5": "NBP-02 IC10", "6ad85db7c782fbf44e84ebf4ed94b0a18c63598f3d4218993dee26ff3b92059f": "NGE-01 IC09P", "da994f3b58a6ae73dc7724da00812122c7ba0dee8afaa9ac4f1f3dbe6b385326": "NGE-01 IC10Q", "c3ffe70cecd9aa593b015b531b38917ece065f596da50eefc9a37358000c9cd6": "NGE-01 IC11N", "72a2fb7c34cd089641b16e48d5da55c062c12dae623169d183144d3696bed4ec": "NGE-01 IC12O", "d7ee04e2c3b8beea023c83009782d71ab2ba886c3213366d1554ee9d1567153d": "NGE-01 IC15I", "e8503bb5c6d978d6e8eae9fddc1d99660f78c8f2617cb0f890c2a820c996c330": "NGE-01 IC16K", "ebfddb58e2d759d14051ea261b31d044b6a96faffc4c66e930fee0e4d74ff891": "NGE-01 IC17G", "9f12d0eeb24368e6a0ab9b11b5561b3735c450d9d2088be23b49c535fba50b18": "NGE-01 IC18H", "b38047130b88da1a70f47ae6462c1a960b66d4866a28ad00d180e49ea6bb58c3": "NGE-01 IC21C", "3a3923871761f893c6ca0c89c2fea281d49b43c9d69cad76b5d06dc5c25c6018": "NGE-01 IC22D", "40d1942f13e96bd2cb90962149fba2359f1c736d47acfb06a83afcceb0c8b382": "NGE-01 IC23A", "0156430a5e3bd5616831edd376297b360fd715d098640a142356a483c3b8f38d": "NGE-01 IC24B", "1b9027f2b49e437e2227ba7e11dfd65dbca38073c6d44ed82eda15812192e7ad": "NPC-01 ATAAW", "32bd01139cf9f83f7e04e1fd26eb0af1476c35bdb3f44fe56e96f0562d054fd3": "NPC-01 ATAAW", "7a7d5745211a96ab2a6ba50ee31c879d64ebacdb36b31e2822438b1aec1121f6": "NPC-01 IC12D12", "83fbe81f783ca67aa2fb386534c7112bce9e373c507e72044fb6bb7b0e18839d": "NPC-01 IC13D13", "26cad712711a9242ed83a54af87f4bb4a6430f2e0b02ab955874405eed4bbbe3": "NPP-04 IC65G", "8cad5c894e449910aba07db07c422464e4a9223ddbec0f53fd79414fdd3ac73f": "NPP-04 IC66H", "769c68b700c392c81f78c1d2656a93a2bd09c794eeb5fc0f91ce296b04ba6d6a": "NPP-04 IC67F", "5728c73fde6671c3f1197a0ff49eeb409606ccb05e953a65cd4ffa90008f0ae0": "NPP-04 IC68E", "77a96f4872b11465509fbc3f6f0dc7ec154e4713abe25a1a890eadb0a67dda53": "NPP-04 IC69C", "d2b7def959e3cbbb122de7c30d4b302f41f45f6460508494772adf3f354aeb10": "NPP-04 IC70A", "f58a359d4f2f42347348c83128e614a8fd1b2c34a06c257e572ac243e7d486c0": "NPP-04 IC71B", "3c3d81fb8932d20acdea66a347a5d9d278b251df8c11087f138fbb356d2cfc6c": "NPP-04 IC72D", "09f0b3a233435c6325c8e5f2d53d02fa99f2cf830fb33961bef4586456167221": "NRP-02 IC102A", "74751a69e7687b5dbec5ac9d892b72de8bbabd88a9014c4a4644597b666781ea": "NRP-02 IC103B", "514bc193e99e61f4341f5facdafd99bf23a34146deb3bb60174984a9fd6e0dd1": "NSI-02 IC53C", "a0c0ee79ec131cb5f6bc67959568a6149d93d112a1d6f47888fd700979e812fa": "NSI-02 IC54D" };
  const BY_ID = {};
  for (const [h, k] of Object.entries(KNOWN)) BY_ID[k.id] = Object.assign({ sha256: h }, k);

  // ---------------------------------------------------------------- helpers
  const hex = (u8) => Array.from(u8, (b) => b.toString(16).padStart(2, '0')).join('');
  async function sha256(u8) {
    const c = (root.crypto && root.crypto.subtle) ? root.crypto : require('crypto').webcrypto;
    return hex(new Uint8Array(await c.subtle.digest('SHA-256', u8)));
  }
  function b64(s) {
    if (typeof atob === 'function') return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
    return new Uint8Array(Buffer.from(s, 'base64'));
  }
  const sum16 = (u8, lo, hi) => { let s = 0; for (let i = lo; i < hi; i++) s += u8[i]; return s & 0xffff; };

  // ---------------------------------------------------------------- TAP (%MPG)
  function parseTap(bytes) {
    let s = '';
    for (const b of bytes) s += String.fromCharCode(b & 0x7f);
    const a = s.indexOf('%');
    if (a < 0) throw new Error('Keine MPG-Daten gefunden (kein "%").');
    s = s.slice(a);
    const e = s.indexOf('\x04');
    if (e >= 0) s = s.slice(0, e);
    const lines = s.replace(/\r\n?/g, '\n').replace(/\0/g, '').split('\n').filter((l, i, arr) => !(l === '' && i === arr.length - 1));
    const values = {}, warnings = [];
    let blocks = 0, i = 0;
    while (i < lines.length) {
      if (lines[i] === '') { i++; continue; }
      const h = /^%MPG(\d{2}) \(([^()]+)\)$/.exec(lines[i]);
      if (!h) throw new Error(`Zeile ${i + 1}: kein MPG-Blockkopf`);
      const start = i++;
      while (i < lines.length && lines[i] !== '?') {
        const r = /^M(\d{5}) (.*)$/.exec(lines[i]);
        if (!r) throw new Error(`Zeile ${i + 1}: ungültiger Eintrag`);
        const mp = parseInt(r[1], 10);
        if (!(mp in values)) values[mp] = r[2].trim();
        i++;
      }
      if (i + 1 >= lines.length) throw new Error(`MPG${h[1]}: Block abgeschnitten`);
      const want = parseInt(lines[i + 1], 16);
      let got = 0;
      for (const ch of lines.slice(start, i).join('').replace(/ /g, '')) got += ch.charCodeAt(0);
      if ((got & 0xffff) !== want) warnings.push(`MPG${h[1]}: Prüfsumme stimmt nicht`);
      blocks++;
      i += 2;
    }
    if (!blocks) throw new Error('Leere TAP-Datei');
    return { values, blocks, warnings };
  }

  // ---------------------------------------------------------------- mod: KDEPR
  const NPP_BANK = 0x80000;                  // bank 0x100000..0x17FFFF
  const KDEPR = [0x14100, 0x16600];          // record area, bank-relative
  const FILLER = [0x7f000, 0x80000];         // tail of the 0xFF run, bank-relative

  function nppBank(chips) {
    const bank = new Uint8Array(NPP_BANK);
    for (const id of ['NPP_I', 'NPP_K', 'NPP_L', 'NPP_M']) {
      const c = chips[id], lane = BY_ID[id].lane;
      for (let i = 0; i < c.length; i++) bank[4 * i + lane] = c[i];
    }
    return bank;
  }
  function splitNpp(bank) {
    const out = {};
    for (const id of ['NPP_I', 'NPP_K', 'NPP_L', 'NPP_M']) {
      const lane = BY_ID[id].lane, c = new Uint8Array(NPP_BANK / 4);
      for (let i = 0; i < c.length; i++) c[i] = bank[4 * i + lane];
      out[id] = c;
    }
    return out;
  }
  function kdeprRecords(bank) {
    const map = {};
    for (let p = KDEPR[0]; p < KDEPR[1] - 1; p++) {
      const n = bank[p];
      if (n >= 5 && n <= 0x3c && bank[p + 1] === 2 && p + n <= KDEPR[1]) {
        const mp = (bank[p + 2] << 8) | bank[p + 3];
        (map[mp] = map[mp] || []).push(p);
      }
    }
    return map;
  }
  function encode(value, L, orig) {
    const v = value.trim();
    const isInt = /^[+-]?\d+$/.test(v);
    if (L === 1 && (!isInt || orig[0] >= 0x20)) {          // character MP (axis letter etc.)
      if (v.length !== 1) throw new Error(`Zeichen erwartet, "${v}" gefunden`);
      return Uint8Array.of(v.charCodeAt(0));
    }
    let n;
    const d = /^([+-]?)(\d*)\.(\d*)$/.exec(v);
    if (d) {                                               // decimal: thousandths, 32 bit
      if (L !== 4 || d[3].length > 3 || (d[2] + d[3]) === '') throw new Error(`Dezimalwert "${v}" passt nicht`);
      n = BigInt((d[2] || '0') + d[3].padEnd(3, '0'));
      if (d[1] === '-') n = -n;
    } else if (isInt) {
      n = BigInt(v);
    } else {
      throw new Error(`Wert "${v}" nicht lesbar`);
    }
    const bits = BigInt(8 * L);
    if (n < -(1n << (bits - 1n)) || n >= (1n << (bits - 1n))) throw new Error(`Wert ${v} passt nicht in ${L} Byte`);
    if (n < 0) n += 1n << bits;
    const out = new Uint8Array(L);
    for (let i = L - 1; i >= 0; i--) { out[i] = Number(n & 0xffn); n >>= 8n; }
    return out;
  }
  function modKdepr(chips, tapValues) {
    const bank = nppBank(chips);
    const target = sum16(bank, 0, NPP_BANK);
    for (let p = FILLER[0]; p < FILLER[1]; p++) if (bank[p] !== 0xff) throw new Error('Füllbereich nicht leer: unbekannte Firmware');
    const recs = kdeprRecords(bank);
    const rep = { changed: 0, same: 0, notInTap: [], noRoom: [], errors: [], ambiguous: [] };
    for (const mpS of Object.keys(recs).sort((a, b) => a - b)) {
      const mp = +mpS, ps = recs[mp];
      if (ps.length !== 1) { rep.ambiguous.push(mp); continue; }
      const p = ps[0], L = bank[p] - 5;
      if (!(mp in tapValues)) { rep.notInTap.push(mp); continue; }
      const v = tapValues[mp];
      if (v === '') continue;
      if (L === 0) { rep.noRoom.push(mp); continue; }
      let val;
      try { val = encode(v, L, bank.subarray(p + 4, p + 4 + L)); }
      catch (e) { rep.errors.push(`M${String(mp).padStart(5, '0')}: ${e.message}`); continue; }
      let diff = false;
      for (let i = 0; i < L; i++) if (bank[p + 4 + i] !== val[i]) diff = true;
      if (diff) { bank.set(val, p + 4); rep.changed++; } else rep.same++;
    }
    if (rep.errors.length) throw new Error('TAP-Werte passen nicht:\n' + rep.errors.join('\n'));
    let need = (sum16(bank, 0, NPP_BANK) - target) & 0xffff, q = FILLER[0];
    while (need) { const k = Math.min(need, 0xff); bank[q++] = 0xff - k; need -= k; }
    if (sum16(bank, 0, NPP_BANK) !== target) throw new Error('Prüfsummenausgleich fehlgeschlagen');
    rep.fillerBytes = q - FILLER[0];
    return { chips: splitNpp(bank), report: rep };
  }

  // ---------------------------------------------------------------- mod: NSI link
  const NSI_BASE = 0x80000, NSI_HOOK = 0x0858ea, NSI_START = 0x9d0b8;
  const HOOK_OLD = [0x4e, 0xb9, 0x00, 0x09, 0x52, 0x98], HOOK_NEW = [0x4e, 0xb9, 0x00, 0x09, 0xd0, 0xb8];
  function modNsi(chips, payload) {
    const a = chips.NSI_A, b = chips.NSI_B, bank = new Uint8Array(0x20000);
    for (let i = 0; i < 0x10000; i++) { bank[2 * i] = b[i]; bank[2 * i + 1] = a[i]; }
    const rd32 = (o) => ((bank[o] << 24) | (bank[o + 1] << 16) | (bank[o + 2] << 8) | bank[o + 3]) >>> 0;
    const start = rd32(12), end = rd32(16), stored = (bank[20] << 8) | bank[21];
    if (start !== 0x80020 || end !== 0x9ffff || stored !== 0xd937) throw new Error('NSI-Prüfsummenkopf unbekannt');
    const at = NSI_HOOK - NSI_BASE, off = NSI_START - NSI_BASE;
    for (let i = 0; i < 6; i++) if (bank[at + i] !== HOOK_OLD[i]) throw new Error('NSI-Einsprung unbekannt (schon gemoddet?)');
    for (let i = 0; i < payload.length; i++) if (bank[off + i] !== 0xff) throw new Error('NSI-Erweiterungsbereich belegt');
    bank.set(HOOK_NEW, at);
    bank.set(payload, off);
    const s = sum16(bank, start - NSI_BASE, end - NSI_BASE + 1);
    bank[20] = s >> 8; bank[21] = s & 0xff;
    const oa = new Uint8Array(0x10000), ob = new Uint8Array(0x10000);
    for (let i = 0; i < 0x10000; i++) { ob[i] = bank[2 * i]; oa[i] = bank[2 * i + 1]; }
    return { chips: { NSI_A: oa, NSI_B: ob }, report: { payloadBytes: payload.length, checksum: s.toString(16).toUpperCase().padStart(4, '0') } };
  }

  // ---------------------------------------------------------------- mod catalogue
  const MODS = [
    {
      id: 'kdepr', group: 'npp',
      title: 'Maschinenparameter fest ins NPP-ROM (KDEPR)',
      text: 'Ist das CMOS leer (z. B. nach Batterieausfall), arbeitet die Steuerung mit deinen Parametern statt mit Nullen. ' +
        'Sind Daten im CMOS, ändert sich nichts. Es ändern sich nur die NPP-EPROMs I, K, L, M. ' +
        'Kenntexte (M65000, M65033–M65037) haben im ROM keinen Platz.',
      chips: ['NPP_I', 'NPP_K', 'NPP_L', 'NPP_M'], needsTap: true,
      status: 'Nur im Emulator geprüft',
    },
    {
      id: 'nsi_v04', group: 'nsi', exclusive: 'nsi',
      title: 'NSI-Link V0.4 (nur lesen)',
      text: 'Telemetrie über die serielle Schnittstelle, SPS-Abbild-Fenster 50h–52h nur lesend. Ändert NSI-EPROMs A und B. PC-Client liegt bei.',
      chips: ['NSI_A', 'NSI_B'], payload: 'nsi_v04', pc: true,
      status: 'ALPHA, nur im Emulator geprüft',
    },
    {
      id: 'nsi_v05', group: 'nsi', exclusive: 'nsi',
      title: 'NSI-Link V0.5 (feste SPS-Adresssätze)',
      text: 'Wie V0.4, zusätzlich feste SPS-Sätze M/I/Q/K (Gruppen 60h–72h, Freigabe 7Fh). Ändert NSI-EPROMs A und B. PC-Client liegt bei.',
      chips: ['NSI_A', 'NSI_B'], payload: 'nsi_v05', pc: true,
      status: 'ALPHA, nur im Emulator geprüft',
    },
  ];

  // ---------------------------------------------------------------- zip (read + write)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xffffffff; for (const b of u8) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zipStore(files) {               // files: [{name, data:Uint8Array}]
    const enc = new TextEncoder(), parts = [], central = [];
    let off = 0;
    const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)), dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate());
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), n = f.data.length;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true);
      h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, n, true); h.setUint32(22, n, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, n, true); c.setUint32(24, n, true);
      c.setUint16(28, name.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), name);
      off += 30 + name.length + n;
    }
    const csize = central.reduce((s, x) => s + x.length, 0);
    const e = new DataView(new ArrayBuffer(22));
    e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true);
    e.setUint32(12, csize, true); e.setUint32(16, off, true);
    const all = [...parts, ...central, new Uint8Array(e.buffer)];
    const out = new Uint8Array(all.reduce((s, x) => s + x.length, 0));
    let p = 0; for (const x of all) { out.set(x, p); p += x.length; }
    return out;
  }
  async function inflateRaw(u8) {
    const ds = new DecompressionStream('deflate-raw');
    const buf = await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer();
    return new Uint8Array(buf);
  }
  async function unzip(u8) {             // -> [{name, data}]
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), out = [];
    let e = u8.length - 22;
    while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
    if (e < 0) throw new Error('Kein gültiges ZIP');
    let p = dv.getUint32(e + 16, true);
    const count = dv.getUint16(e + 10, true), dec = new TextDecoder();
    for (let i = 0; i < count; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('ZIP-Verzeichnis beschädigt');
      const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true);
      const nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true);
      const lo = dv.getUint32(p + 42, true), name = dec.decode(u8.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + xl + cl;
      if (name.endsWith('/')) continue;
      const ds = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
      const raw = u8.subarray(ds, ds + csize);
      if (method === 0) out.push({ name, data: raw.slice() });
      else if (method === 8) out.push({ name, data: await inflateRaw(raw) });
    }
    return out;
  }

  root.D11Mods = { KNOWN, OTHER, BY_ID, MODS, sha256, b64, parseTap, modKdepr, modNsi, zipStore, unzip, encode, hex };
  if (typeof module !== 'undefined') module.exports = root.D11Mods;
})(typeof globalThis !== 'undefined' ? globalThis : this);
