/* Dialog 11 firmware modder: core functions (browser and Node).
 *
 * Everything runs locally. Firmware is never part of this repository: the
 * user supplies original EPROM images, they are recognised by SHA-256 and
 * patched in memory. Only payloads written for this project are embedded.
 */
(function (root) {
  'use strict';
  const I18N = root.D11I18n || (typeof require === 'function' ? require('./i18n.js') : null);
  const t = (k, ...a) => (I18N ? I18N.t(k, ...a) : k);

  // ---------------------------------------------------------------- known chips
  const KNOWN = {
    // NPP-04 bank 0x100000..0x17FFFF, lane = byte position in each 32-bit word
    'ccc8f232acab140380e57d2c32a04a635c2400dd76e26b121b5aefaa10dc0d3c': { id: 'NPP_I', board: 'NPP-04 7.07', chip: 'I', ic: 'IC78', name: 'IC78I-44209-451-07.BIN', lane: 3 },
    '976a9405c6fcd75a7a9bc138e266bfb2df09abcb75beef7f5e5597a540163a46': { id: 'NPP_K', board: 'NPP-04 7.07', chip: 'K', ic: 'IC79', name: 'IC79K-44209-451-07.BIN', lane: 2 },
    '7b4d41edb306039ec2a7ffe36554f04356fa95ea718cbde8e867edac272ad507': { id: 'NPP_L', board: 'NPP-04 7.07', chip: 'L', ic: 'IC77', name: 'IC77L-44209-451-07.BIN', lane: 1 },
    'f2abbfd4e34385ec5c86534c313032ba0e7a67f17f5f2f2176b1f28cdba2768b': { id: 'NPP_M', board: 'NPP-04 7.07', chip: 'M', ic: 'IC80', name: 'IC80M-44209-451-07.BIN', lane: 0 },
    // NPP-04 bank 0x080000..0x0FFFFF
    '5728c73fde6671c3f1197a0ff49eeb409606ccb05e953a65cd4ffa90008f0ae0': { id: 'NPP_E', board: 'NPP-04 7.07', chip: 'E', ic: 'IC68', name: 'IC68E-44209-451-07.BIN', lane: 3 },
    '769c68b700c392c81f78c1d2656a93a2bd09c794eeb5fc0f91ce296b04ba6d6a': { id: 'NPP_F', board: 'NPP-04 7.07', chip: 'F', ic: 'IC67', name: 'IC67F-44209-451-07.BIN', lane: 2 },
    '26cad712711a9242ed83a54af87f4bb4a6430f2e0b02ab955874405eed4bbbe3': { id: 'NPP_G', board: 'NPP-04 7.07', chip: 'G', ic: 'IC65', name: 'IC65G-44209-451-07.BIN', lane: 1 },
    '8cad5c894e449910aba07db07c422464e4a9223ddbec0f53fd79414fdd3ac73f': { id: 'NPP_H', board: 'NPP-04 7.07', chip: 'H', ic: 'IC66', name: 'IC66H-44209-451-07.BIN', lane: 0 },
    // V4.274B NPP bank 0x000000..0x07FFFF (16-chip set A..Q, socket names as in the dump set)
    'de4ae48d7c697409a001fed46867aca7762c1711620392758d95f95a54097892': { id: 'NPP4_A', board: 'NPP 4.274B', chip: 'A', ic: 'A', name: 'A.BIN', lane: 3 },
    '1ceeebdb479efd62f410f0bfd24dcb84f100c6872c87066add48aa39460ea823': { id: 'NPP4_B', board: 'NPP 4.274B', chip: 'B', ic: 'B', name: 'B.BIN', lane: 2 },
    '9e0145164dab684568122dbf7af2c2c7c943543d08079dca4dd7a2c19820004b': { id: 'NPP4_C', board: 'NPP 4.274B', chip: 'C', ic: 'C', name: 'C.BIN', lane: 1 },
    '8127cdaad552c08028aa272c7ce578c874ca84cd9bf77cd65b93ff25a3dc1d2c': { id: 'NPP4_D', board: 'NPP 4.274B', chip: 'D', ic: 'D', name: 'D.BIN', lane: 0 },
    // V4.274B: NPP bank 0x180000..0x1FFFFF, NSI, NGE banks 0x100000 (G, H) and 0x180000 (P, Q: message texts, only read)
    'b2cf9ae567020cbd1a44f3b8c5139a24801755231132f1bfb9923f198603f8ca': { id: 'NPP4_N', board: 'NPP 4.274B', chip: 'N', ic: 'N', name: 'N.BIN', lane: 3 },
    'a4de1f4560418504b7bd01f23bf7f1aa04b341ad56d2e02cbabf2a9401879cec': { id: 'NPP4_O', board: 'NPP 4.274B', chip: 'O', ic: 'O', name: 'O.BIN', lane: 2 },
    'eff6d66e52a20a9c07f4c52494a38bee43b3aad91f0ccaf87330f92c5962907e': { id: 'NPP4_P', board: 'NPP 4.274B', chip: 'P', ic: 'P', name: 'P.BIN', lane: 1 },
    'ebcae4ea1918f678e55e548d868fb874d38fd8b7c989c221705942fd3be2f197': { id: 'NPP4_Q', board: 'NPP 4.274B', chip: 'Q', ic: 'Q', name: 'Q.BIN', lane: 0 },
    '5d75f7b756e78e0959fdd471df20d6f0fb3007db3d551b51d7bd2167dd98c606': { id: 'NSI4_A', board: 'NSI 4.274B', chip: 'A', ic: 'A', name: 'A.BIN' },
    'e8bb86489b445dc38dde70175d93c0fbfbb9a4db2815634db300a4c2cd84ebd7': { id: 'NSI4_B', board: 'NSI 4.274B', chip: 'B', ic: 'B', name: 'B.BIN' },
    '6aa9ab8e826c40b947cf19aec9284c93493181d1d041c2712bff828dbce58270': { id: 'NGE4_G', board: 'NGE 4.274B', chip: 'G', ic: 'G', name: 'G.BIN' },
    '77044e374745234863a603a711d4083a6483fce410411b9f9bb0c98c82371cbe': { id: 'NGE4_H', board: 'NGE 4.274B', chip: 'H', ic: 'H', name: 'H.BIN' },
    '5c6b2cfc41b14dc8d6a812d9ecba9aed24d2617f0b1dc263d9fe052ce25fb3b3': { id: 'NGE4_P', board: 'NGE 4.274B', chip: 'P', ic: 'P', name: 'P.BIN' },
    'f944ba4b57b56d59248b84916929cd3aacc38a218327c5a3fe6608dea3e116a3': { id: 'NGE4_Q', board: 'NGE 4.274B', chip: 'Q', ic: 'Q', name: 'Q.BIN' },
    // NSI-02 bank 0x80000..0x9FFFF: IC52B = even bytes, IC51A = odd bytes
    // NGE-01 bank 0x100000..0x11FFFF: IC18H = even bytes, IC17G = odd bytes
    'ebfddb58e2d759d14051ea261b31d044b6a96faffc4c66e930fee0e4d74ff891': { id: 'NGE_G', board: 'NGE-01 7.07', chip: 'G', ic: 'IC17', name: 'IC17G-44209-464-07.BIN' },
    '9f12d0eeb24368e6a0ab9b11b5561b3735c450d9d2088be23b49c535fba50b18': { id: 'NGE_H', board: 'NGE-01 7.07', chip: 'H', ic: 'IC18', name: 'IC18H-44209-464-07.BIN' },
    // NGE-01 bank 0x180000..0x19FFFF: message texts (IC10Q = even bytes, IC09P = odd bytes), only read
    '6ad85db7c782fbf44e84ebf4ed94b0a18c63598f3d4218993dee26ff3b92059f': { id: 'NGE_P', board: 'NGE-01 7.07', chip: 'P', ic: 'IC09', name: 'IC09P-44209-464-07.BIN' },
    'da994f3b58a6ae73dc7724da00812122c7ba0dee8afaa9ac4f1f3dbe6b385326': { id: 'NGE_Q', board: 'NGE-01 7.07', chip: 'Q', ic: 'IC10', name: 'IC10Q-44209-464-07.BIN' },
    'b3b160705b177ce54c56babf6a6e6cf339216e63b302de9b1ca8c9d8403e82d8': { id: 'NSI_A', board: 'NSI-02 7.07', chip: 'A', ic: 'IC51', name: 'IC51A_44209-424-08.BIN' },
    '758a2fdf813853fe709007b8e6fcdbb0bb8043e7d530d09d6798a022369e3c47': { id: 'NSI_B', board: 'NSI-02 7.07', chip: 'B', ic: 'IC52', name: 'IC52B_44209-424-08.BIN' },
  };
  // other original 7.07 chips: recognised, not needed by any mod
  const OTHER = { "6f30980984b7aa9c14fe2c6b6456b8da7f810a79eea29ffafcb193f773de8bd0": "NBP 4.274B", "6fa96e76da50d501b6ec05c3348060fac03771ccd3472fd57bdfd7e5722812a8": "NPC 4.274B Chip D12", "9d3676f906dfc65aec9692e5a67afe6c40279e57330e90429ff44db2a9ea3db8": "NPC 4.274B Chip D13", "0d776b0dd6cf1828a27d93823a35c46ff56bab6e8d94d1a7df936c0748cdd0a5": "NBP-02 IC10", "c3ffe70cecd9aa593b015b531b38917ece065f596da50eefc9a37358000c9cd6": "NGE-01 IC11N", "72a2fb7c34cd089641b16e48d5da55c062c12dae623169d183144d3696bed4ec": "NGE-01 IC12O", "d7ee04e2c3b8beea023c83009782d71ab2ba886c3213366d1554ee9d1567153d": "NGE-01 IC15I", "e8503bb5c6d978d6e8eae9fddc1d99660f78c8f2617cb0f890c2a820c996c330": "NGE-01 IC16K", "b38047130b88da1a70f47ae6462c1a960b66d4866a28ad00d180e49ea6bb58c3": "NGE-01 IC21C", "3a3923871761f893c6ca0c89c2fea281d49b43c9d69cad76b5d06dc5c25c6018": "NGE-01 IC22D", "40d1942f13e96bd2cb90962149fba2359f1c736d47acfb06a83afcceb0c8b382": "NGE-01 IC23A", "0156430a5e3bd5616831edd376297b360fd715d098640a142356a483c3b8f38d": "NGE-01 IC24B", "1b9027f2b49e437e2227ba7e11dfd65dbca38073c6d44ed82eda15812192e7ad": "NPC-01 ATAAW", "32bd01139cf9f83f7e04e1fd26eb0af1476c35bdb3f44fe56e96f0562d054fd3": "NPC-01 ATAAW", "7a7d5745211a96ab2a6ba50ee31c879d64ebacdb36b31e2822438b1aec1121f6": "NPC-01 IC12D12", "83fbe81f783ca67aa2fb386534c7112bce9e373c507e72044fb6bb7b0e18839d": "NPC-01 IC13D13", "77a96f4872b11465509fbc3f6f0dc7ec154e4713abe25a1a890eadb0a67dda53": "NPP-04 IC69C", "d2b7def959e3cbbb122de7c30d4b302f41f45f6460508494772adf3f354aeb10": "NPP-04 IC70A", "f58a359d4f2f42347348c83128e614a8fd1b2c34a06c257e572ac243e7d486c0": "NPP-04 IC71B", "3c3d81fb8932d20acdea66a347a5d9d278b251df8c11087f138fbb356d2cfc6c": "NPP-04 IC72D", "09f0b3a233435c6325c8e5f2d53d02fa99f2cf830fb33961bef4586456167221": "NRP-02 IC102A", "74751a69e7687b5dbec5ac9d892b72de8bbabd88a9014c4a4644597b666781ea": "NRP-02 IC103B", "514bc193e99e61f4341f5facdafd99bf23a34146deb3bb60174984a9fd6e0dd1": "NSI-02 IC53C", "a0c0ee79ec131cb5f6bc67959568a6149d93d112a1d6f47888fd700979e812fa": "NSI-02 IC54D", "c28f37db9407021237bced9048ec9c8218d380bbd13a3abc640129116b5a132c": "NGE 4.274B Chip A", "a7fd070c10c20b15f0e0d0850c79fb0b005b19d5f12db971628d7162ae430958": "NGE 4.274B Chip B", "53e67e2e7571cc0c673127d7c6c49eb414dde280cabd6bf0113aa54981feb4b8": "NGE 4.274B Chip C", "1abd99182ca37eb9fb21c40f31390a89603e71001ab611de85a5da086b06f789": "NGE 4.274B Chip D", "2537c4594f49cf54bb12d4081ec324495579f94154522366cc48476fbd94ddfa": "NGE 4.274B Chip I", "98d72e5212ee0039a8a17891163233debf7a1143aa1d67b97a081f90c05698b4": "NGE 4.274B Chip K", "14e119fb045406415308b703d68cc7b978f68323386ed0fe51c91a725d31d62c": "NGE 4.274B Chip N", "f38eb113eacb725443d50adce2cfdb63a63fda40f287daf19be3f0ec7e3483b3": "NGE 4.274B Chip O", "d6de8978f0df8e7b60e88a996822635c24e0b323048eee06df8c077a22ea799c": "NPP 4.274B Chip E", "b639377a8b2899e12b37b945a627b17f84bb2bc544a8787ba55ff5586a1b1025": "NPP 4.274B Chip F", "aca4b1fd4b4fa41373fbf99c30164a6dcaee1772cb0af2e61163ac262594f099": "NPP 4.274B Chip G", "1e76c0a60dc0873d5edc6e4cd01fe7dcb62e172cd3b84537fe43a31a0385ed9e": "NPP 4.274B Chip H", "268f42c30169e0a3f5184327cb762428c2e12d2275057393a213e323a891160a": "NPP 4.274B Chip I", "772b469ec22941efdc3898945b57baa20fa804608384d3fc1ba021e4be9722dc": "NPP 4.274B Chip K", "4caa7fa6e488152e3cbe1e75c8064ddad572acdaa8333fd44d35a94f7ffcdc68": "NPP 4.274B Chip L", "287036643f379824f355be919e0b485428dfb9a76e44b43fe7f311cd728918b0": "NPP 4.274B Chip M", "0e7f8f4852469a561735c2a6184e567ffa189f6fb8acbcc9a43bd0924e99d783": "NRP 4.274B Chip A", "e1b5451009017d671245c59ccfc104a134b1e073e387a201a7f1e3587c2b6ecc": "NRP 4.274B Chip B", "2d98358675bec6949153664be93390db304a1565e370040c19051b5f26905c74": "NRP 4.274B Chip C", "9c26ebb2b59139e0ba3f93ab81170c0a2c0ba046020c8b9dc3ee77202d9a733a": "NRP 4.274B Chip D", "bb3a2989bf116d91ce4350096a358c13ee317d1b9d42d1e52a5fd43dac89f990": "NSI 4.274B Chip C", "6863e60f416754041bf8e19f1360497d61af867e22fb2d5d85630e75af230987": "NSI 4.274B Chip D" };
  // The two versions side by side: same jobs, other chips. Every mod below is
  // one function with the numbers of the version (`SETS`).
  const V707 = '7.07', V4274 = '4.274B';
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
    if (a < 0) throw new Error(t('err.noMpg'));
    s = s.slice(a);
    const e = s.indexOf('\x04');
    if (e >= 0) s = s.slice(0, e);
    const lines = s.replace(/\r\n?/g, '\n').replace(/\0/g, '').split('\n').filter((l, i, arr) => !(l === '' && i === arr.length - 1));
    const values = {}, lists = {}, warnings = [];
    let blocks = 0, i = 0;
    while (i < lines.length) {
      if (lines[i] === '') { i++; continue; }
      const h = /^%MPG(\d{2}) \(([^()]+)\)$/.exec(lines[i]);
      if (!h) throw new Error(t('err.noHead', i + 1));
      const start = i++;
      while (i < lines.length && lines[i] !== '?') {
        const r = /^M(\d{5}) (.*)$/.exec(lines[i]);
        if (!r) throw new Error(t('err.badEntry', i + 1));
        const mp = parseInt(r[1], 10);
        if (!(mp in values)) values[mp] = r[2].trim();
        (lists[mp] = lists[mp] || []).push(r[2].trim());
        i++;
      }
      if (i + 1 >= lines.length) throw Object.assign(new Error(t('err.cut', h[1])), { cut: true });
      const want = parseInt(lines[i + 1], 16);
      let got = 0;
      for (const ch of lines.slice(start, i).join('').replace(/ /g, '')) got += ch.charCodeAt(0);
      if ((got & 0xffff) !== want) warnings.push(t('warn.sum', h[1]));
      blocks++;
      i += 2;
    }
    if (!blocks) throw new Error(t('err.emptyTap'));
    return { values, lists, blocks, warnings };
  }

  // ---------------------------------------------------------------- mod: KDEPR
  // One NPP bank of 4 interleaved 128 KiB chips holds the KDEPR set. The set is
  // found by name and its block list, so the same code serves both versions.
  const NPP_BANK = 0x80000;
  const FILLER = [0x7f000, 0x80000];          // bank-relative tail of a 0xFF run
  const KDEPR_BANKS = {
    '7.07':   { base: 0x100000, chips: ['NPP_I', 'NPP_K', 'NPP_L', 'NPP_M'], room: 0x7f000 },
    // 0x7E000..0x7EFFF: 3D probe
    '4.274B': { base: 0x000000, chips: ['NPP4_A', 'NPP4_B', 'NPP4_C', 'NPP4_D'], room: 0x7e000 },
  };

  function nppBank(chips, ids) {
    const bank = new Uint8Array(NPP_BANK);
    for (const id of ids) {
      const c = chips[id], lane = BY_ID[id].lane;
      for (let i = 0; i < c.length; i++) bank[4 * i + lane] = c[i];
    }
    return bank;
  }
  function splitNpp(bank, ids) {
    const out = {};
    for (const id of ids) {
      const lane = BY_ID[id].lane, c = new Uint8Array(NPP_BANK / 4);
      for (let i = 0; i < c.length; i++) c[i] = bank[4 * i + lane];
      out[id] = c;
    }
    return out;
  }
  const rd32 = (u8, o) => ((u8[o] << 24) | (u8[o + 1] << 16) | (u8[o + 2] << 8) | u8[o + 3]) >>> 0;
  function kdeprRecords(bank, base) {
    // header: ptr(after name) "KDEPR\0" ... first entry at +0x1C; entries 0x18 bytes, "NIL\xff" at +0x14
    const name = [0x4b, 0x44, 0x45, 0x50, 0x52, 0];
    let head = -1;
    for (let s = 4; s < bank.length - 6 && head < 0; s++) {
      let ok = true;
      for (let i = 0; i < 6; i++) if (bank[s + i] !== name[i]) { ok = false; break; }
      if (ok && rd32(bank, s - 4) === base + s + 6) head = s - 4;
    }
    if (head < 0) throw new Error(t('err.noKdepr'));
    const map = {};
    let blocks = 0;
    for (let e = head + 0x1c; rd32(bank, e + 0x14) === 0x4e494cff; e += 0x18) {
      const blk = rd32(bank, e + 4) - base, len = rd32(bank, blk + 4), end = blk + 8 + len;
      if (blk < 0 || end > bank.length) throw new Error(t('err.badBlocks'));
      let p = blk + 8;
      while (p < end && bank[p] === 0) p++;
      while (p < end) {
        const n = bank[p];
        if (n < 5 || n > 0x3c || bank[p + 1] !== 2 || p + n > end) break;
        const mp = (bank[p + 2] << 8) | bank[p + 3];
        (map[mp] = map[mp] || []).push(p);
        p += n;
        while (p < end && bank[p] === 0) p++;
      }
      blocks++;
    }
    if (!blocks) throw new Error(t('err.noBlocks'));
    return { map, head, blocks };
  }
  // Records of one KDEPR block: header 4 x 00, size (32 bit), 2 x 00; every
  // record starts at an odd address (00 pad byte if needed). The size field
  // is the end rounded down to even, so an odd last record's flag lies past it.
  function blockRecords(bank, blk) {
    const size = rd32(bank, blk + 4), out = [];
    let p = blk + 10;
    while (p < blk + size) {
      if (bank[p] === 0 && p % 2 === 0) { p++; continue; }
      const n = bank[p];
      if (p % 2 !== 1 || bank[p + 1] !== 2 || n < 5) throw new Error(t('err.badBlocks'));
      out.push(bank.slice(p, p + n));
      p += n;
    }
    return out;
  }
  function buildBlock(recs) {
    const b = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
    for (const r of recs) { if (b.length % 2 === 0) b.push(0); for (const x of r) b.push(x); }
    const size = b.length & ~1;
    b[4] = size >>> 24; b[5] = (size >>> 16) & 0xff; b[6] = (size >>> 8) & 0xff; b[7] = size & 0xff;
    return Uint8Array.from(b);
  }
  // Record with a new length: text MPs (M65000, M65033..) and compensation
  // tables (Mxx999: pairs of position 32 bit + correction 16 bit, end 7FFFFFFF).
  // Flag byte 00: with FF the NPP rejects the set (emulator: KD 4303, export 1601).
  function grownRecord(mp, value, list) {
    let val;
    if (mp % 1000 === 999) {
      const v = [];
      for (const line of (list || []).slice(1)) {
        const m = /^([+-]?\d+)\s+([+-]?\d+)$/.exec(line);
        if (!m) throw new Error(t('err.table', 'M' + String(mp).padStart(5, '0'), line));
        const pos = parseInt(m[1], 10), cor = parseInt(m[2], 10);
        if (pos < -0x80000000 || pos > 0x7ffffffe || cor < -0x8000 || cor > 0x7fff) throw new Error(t('err.table', 'M' + String(mp).padStart(5, '0'), line));
        v.push((pos >>> 24) & 0xff, (pos >>> 16) & 0xff, (pos >>> 8) & 0xff, pos & 0xff, (cor >>> 8) & 0xff, cor & 0xff);
      }
      v.push(0x7f, 0xff, 0xff, 0xff);
      val = v;
    } else {
      val = [];
      for (const ch of value) { const c = ch.charCodeAt(0); if (c < 0x20 || c > 0x7e) throw new Error(t('err.text', 'M' + mp, value)); val.push(c); }
    }
    if (val.length + 5 > 0xfe) throw new Error(t('err.long', 'M' + String(mp).padStart(5, '0')));
    return Uint8Array.from([val.length + 5, 2, mp >> 8, mp & 0xff, ...val, 0]);
  }
  // Rebuilt blocks go into the 0xFF run that ends with FILLER, from 0x70000
  // at the earliest (7.07: 0x70000, as verified in the emulator; 4.274B: 0x7BA50).
  function relocate(bank, base, head, grown, room) {
    let lo = room;
    while (lo > 0 && bank[lo - 1] === 0xff) lo--;
    const RELOC = [Math.max(0x70000, ((lo + 0xf) & ~0xf) + 0x10), room];
    let at = RELOC[0];
    const moved = [];
    for (let e = head + 0x1c; rd32(bank, e + 0x14) === 0x4e494cff; e += 0x18) {
      const blk = rd32(bank, e + 4) - base, recs = blockRecords(bank, blk);
      let hit = false;
      for (let i = 0; i < recs.length; i++) {
        const mp = (recs[i][2] << 8) | recs[i][3];
        if (grown[mp]) { recs[i] = grown[mp]; moved.push(mp); hit = true; }
      }
      if (!hit) continue;
      const b = buildBlock(recs);
      if (at + b.length > RELOC[1]) throw new Error(t('err.filler'));
      bank.set(b, at);
      const a = base + at;
      bank[e + 4] = a >>> 24; bank[e + 5] = (a >>> 16) & 0xff; bank[e + 6] = (a >>> 8) & 0xff; bank[e + 7] = a & 0xff;
      at = (at + b.length + 0xf) & ~0xf;
    }
    return moved.sort((x, y) => x - y);
  }
  function kdeprVersion(chips) {
    for (const [v, c] of Object.entries(KDEPR_BANKS)) if (c.chips.every((id) => chips[id])) return v;
    return null;
  }
  function encode(value, L, orig) {
    const v = value.trim();
    const isInt = /^[+-]?\d+$/.test(v);
    if (L === 1 && (!isInt || orig[0] >= 0x20)) {          // character MP (axis letter etc.)
      if (v.length !== 1) throw new Error(t('err.char', v));
      return Uint8Array.of(v.charCodeAt(0));
    }
    let n;
    const d = /^([+-]?)(\d*)\.(\d*)$/.exec(v);
    if (d) {                                               // decimal: thousandths, 32 bit
      if (L !== 4 || d[3].length > 3 || (d[2] + d[3]) === '') throw new Error(t('err.decimal', v));
      n = BigInt((d[2] || '0') + d[3].padEnd(3, '0'));
      if (d[1] === '-') n = -n;
    } else if (isInt) {
      n = BigInt(v);
    } else {
      throw new Error(t('err.unreadable', v));
    }
    const bits = BigInt(8 * L);
    if (n < -(1n << (bits - 1n)) || n >= (1n << (bits - 1n))) throw new Error(t('err.range', v, L));
    if (n < 0) n += 1n << bits;
    const out = new Uint8Array(L);
    for (let i = L - 1; i >= 0; i--) { out[i] = Number(n & 0xffn); n >>= 8n; }
    return out;
  }
  function modKdepr(chips, tapValues, version, tapLists) {
    version = version || kdeprVersion(chips);
    const cfg = KDEPR_BANKS[version];
    if (!cfg) throw new Error(t('err.noNpp'));
    const bank = nppBank(chips, cfg.chips);
    const target = sum16(bank, 0, NPP_BANK);
    for (let p = FILLER[0]; p < FILLER[1]; p++) if (bank[p] !== 0xff) throw new Error(t('err.filler'));
    const found = kdeprRecords(bank, cfg.base), recs = found.map;
    const rep = { version, blocks: found.blocks, changed: 0, same: 0, notInTap: [], noRoom: [], grown: [], errors: [], ambiguous: [] };
    const grown = {};
    for (const mpS of Object.keys(recs).sort((a, b) => a - b)) {
      const mp = +mpS, ps = recs[mp];
      if (ps.length !== 1) { rep.ambiguous.push(mp); continue; }
      const p = ps[0], L = bank[p] - 5;
      if (!(mp in tapValues)) { rep.notInTap.push(mp); continue; }
      const v = tapValues[mp];
      // compensation table or machine identity text (M65000, M65033..37) with
      // another length: rebuilt record in a moved block. Version texts
      // (M65002..) belong to the firmware and are not grown.
      const table = mp % 1000 === 999 && tapLists && (tapLists[mp] || []).length > 1;
      const ident = (mp === 65000 || (mp >= 65033 && mp <= 65037)) && v !== '' && v.length !== L;
      if (table || ident) {
        try {
          const r = grownRecord(mp, v, tapLists && tapLists[mp]);
          let same = r.length === bank[p];
          for (let i = 4; same && i < r.length - 1; i++) if (r[i] !== bank[p + i]) same = false;
          if (same) rep.same++; else grown[mp] = r;
        } catch (e) { rep.errors.push(e.message); }
        continue;
      }
      if (v === '') continue;
      // other texts: only copied if they fit, otherwise left as in ROM
      if (L === 0 || (mp >= 65000 && !/^[+-]?\d+(\.\d*)?$/.test(v) && v.length > L)) { rep.noRoom.push(mp); continue; }
      let val;
      try { val = encode(v, L, bank.subarray(p + 4, p + 4 + L)); }
      catch (e) { rep.errors.push(`M${String(mp).padStart(5, '0')}: ${e.message}`); continue; }
      let diff = false;
      for (let i = 0; i < L; i++) if (bank[p + 4 + i] !== val[i]) diff = true;
      if (diff) { bank.set(val, p + 4); rep.changed++; } else rep.same++;
    }
    if (rep.errors.length) throw new Error(t('err.values', rep.errors.join('\n')));
    if (Object.keys(grown).length) { rep.grown = relocate(bank, cfg.base, found.head, grown, cfg.room); rep.changed += rep.grown.length; }
    let need = (sum16(bank, 0, NPP_BANK) - target) & 0xffff, q = FILLER[0];
    while (need) { const k = Math.min(need, 0xff); bank[q++] = 0xff - k; need -= k; }
    if (sum16(bank, 0, NPP_BANK) !== target) throw new Error(t('err.compensate'));
    rep.fillerBytes = q - FILLER[0];
    return { chips: splitNpp(bank, cfg.chips), report: rep };
  }

  // ---------------------------------------------------------------- mod: 3D probe menu
  // Manual main menu (BA 1): softkey 4 "Antasten 3D-Taster" opens a softkey
  // line X/Y/Z Null, X/Y/Z Rotation, Nullpunkt Loeschen, zurueck.
  // NPP: hook in the key intake 0x1050A6; code 0x168000, filler 0x16F000 (bank
  // 0x100000, chips I/K/L/M). No overlap with the parameter mod (0x170000..,
  // 0x17F000..).
  // NGE: the labels come from a hook on the text lookup call 0x10530C of the
  // softkey bar; code 0x118000, filler 0x11C000 (bank 0x100000, chips G/H).
  // Source: Deckel-Dialog-11-Reverse-Engineering emulator/d11/npp_probe_menu.s,
  // nge_probe_text.s, builders npp_probe_patch.py (7.07, numbers above) and
  // v4274_mods.py (4.274B, numbers in payloads.js).
  const PROBE = { hook: 0x050a6, code: 0x68000, filler: [0x6f000, 0x70000],
    old: '4a1466064a2c0001670e', jump: '4ef9001680004e714e71',
    bin: '0c793d7b0047c0006700001c41f90047c000702b429851c8fffc6100024433fc' +
      '3d7b0047c000610002904a390047c0036600010e3014670001b242540c380001' +
      'be276600019a3200044108000c4100076200018c4a390047c002660000560c41' +
      '00036600017a0cb900010000fffe92166600016c0c79f009fffe921a66000160' +
      '610001906600015841f9fffe920443f90047c008740b22d851cafffc42390047' +
      'c039610001bc13fc00010047c0026000013a0c410003650000280c4100056300' +
      '006c610001b80c4100076700006843f90047c06432fc075732fc073060000030' +
      '6100019a43f90047c0644ab9fffe8c006700001241f90046e23c610006784a80' +
      '6700000c0641075832c132fc073032fc0b07425142790047c00442790047c006' +
      '13fc00010047c003600000c0610003e2600000b813fc00020047c002600000ac' +
      '52790047c0060c790bb80047c0066500000c42390047c0036000009012390047' +
      'c0030c0100016600001a13fc00020047c003610000d667000072303c08006000' +
      '005e0c01000266000012610000be6600005a720313c10047c0030c0100036600' +
      '002c32390047c00441f90047c064303010006700000c54790047c00460000020' +
      '13fc00040047c0036000002042390047c0036100007666000012303c0800206e' +
      '000c30804ef9001050d44ef9001050be0c380001be27660000180cb900060000' +
      'fffe92046600000a0c790001fffe92084e756100ffdc6600003008390001fffe' +
      '93066600002408390001fffe9308660000180cb94735312a0045d9d067000006' +
      'b0004e75023c00fb4e750c380001be276600000c0cb94735312a0045d9d04e75' +
      '41f9fffe92c04210422800144228002823fc800000000047c03c4e7510390047' +
      'c0396700001e42390047c03961000016421023fc800000000047c03c01f90047' +
      'c0384e7541f9fffe92843400024200ffc4fc0014d0c24e754af9fffe92006b00' +
      '012674000c380001be276700001842390047c00242390047c00342390047c039' +
      '600000f84a390047c0026600005a6100ff226600002a0cb900010000fffe9216' +
      '660000d84a79fffe921a660000ce33fcf009fffe921a08c20003600000be0cb9' +
      '00010000fffe9216660000b00c79f009fffe921a660000a44279fffe921a08c2' +
      '0003600000960c3900020047c0026600002841f90047c00843f9fffe9204720b' +
      '22d851c9fffc42390047c00242390047c03974ff60000064610000f60c79f000' +
      'fffe9208650000166100005e14390047c03842390047c038600000406100fe52' +
      '6700001c4a390047c0036600002e42390047c00242390047c0396000001e41f9' +
      'fffe9204303cf001720720fc0001000030c0524051c9fff474ff8539fffe9201' +
      '4239fffe92004e7548e7380043fa00404ab9fffe8c006700000c61000044c8fc' +
      '0006d2c441f9fffe920876003219b2506700000a308107f90047c0385c885243' +
      '0c4300036500ffe64cdf001c4e75f001f002f003f00af00bf003f00cf002f00d' +
      '2039fffe8c0078014a390047c03b6700000e0c3900020047c03b6000000a0c79' +
      '0002fffe8bfc66000006780244804e750c3900050047c0396700004e2039fffe' +
      '8c00b0b90047c03c6700003e23c00047c03c2f0241f9fffe92e810fc001243fa' +
      '002a720012390047c03bc2fc0009d2c1720810d951c9fffc7201610008d6241f' +
      '08f900050047c0384e75526f746174696f6e20526f742e2058592020526f742e' +
      '205a58202020204d69747465202020204b726569732020526f746174696f6e20' +
      '2050756e6b7420207a75206b75727a2048e71f003001b0390047c03967000014' +
      '6100fd5a300113c00047c03942390047c03a740014390047c03ac4fc000c41f9' +
      '0047c040d0c243f90046e23c20d920d9209152390047c03a76020c0000046600' +
      '00047603b6390047c03a6300002a6100fd3410fc0011610000b243faff847406' +
      '10d951cafffc14390047c03a0602003110826000008842390047c03943f90047' +
      'c0640c000003670000120c00000467000044610003a660000006610000864a80' +
      '6600004030016100fcdc421023fc800000000047c03c32fc0b07425142790047' +
      'c00442790047c00613fc00010047c0036000002a6100042a4a80660000066000' +
      'ffd630016100fc9e10fc00126100001c43fafef5740810d951cafffc300101f9' +
      '0047c0384cdf00f84e7543fafe9e74001400c4fc0009d2c2740810d951cafffc' +
      '4e754ab9fffe8c006600005e3f0141f90047c040760078007a007c002030640c' +
      '90b0640024006a0000044482b48363000008260238062a0052460c4600036500' +
      'ffdc70ff0c83000003e8650000180644075832c420054c7c0800000000026100' +
      '063a7000321f4e7548e75f2045f90047c0406100fd8c610001b62612d6aa000c' +
      'e28323c30047c0a4262a0004d6aa0010e28323c30047c0a8262a0008d6aa0014' +
      'e28323c30047c0ac262a000c96922e32440c9eb2440032040a4100032032140c' +
      '90b2140024406100011072002a036a000004448520076a0000044480b0856300' +
      '00062a003204200a6a0000044480b0856300000a2a0032040a41000370ff0c85' +
      '000003e86500002841f90047c0a4610000244a80670000180641075832c1200a' +
      '4c7c0800000000026100057070004cdf04fa4e7548e75f2024486100fcc44a41' +
      '6700000eb2446700000870ff60000084610000dc41f9fffe9f40261296902e32' +
      '44009eb04400610000704a416600001c20032405610000982e03260020072406' +
      '6100008c2e0060000018200724066100007e2600448320072405610000722e00' +
      '41f9fffe9f4045f90046e23c32fc0758201290909083610004e2303c0758d044' +
      '32c02032440090b044009087610004cc70004cdf04fa4e7548e7480020032405' +
      '6100002c22002007240661000022d28020072405610000182800200324066100' +
      '000e988026012e044cdf00124e752f034c020c037400068020000000d782e58b' +
      'e5980280000000038083261f4e7548e779807e000c8000015f906f00000e0480' +
      '0002bf2046076000ffec0c80fffea0706c00000e06800002bf2046076000ffec' +
      '4c3c0800000003e82a3c26dd3b6a7c0041fa003c78002405e8a22606e8a34a80' +
      '6b00000c9a83dc82909860000008da839c82d09852440c44001b6500ffda4a07' +
      '67000006448544864cdf019e4e7502aea540019559bb00d62d13006cb8180036' +
      '920e001b4fd7000da8c60006d47e00036a430001b5220000da9100006d480000' +
      '36a400001b5200000da9000006d50000036a000001b5000000db0000006d0000' +
      '00370000001b0000000e000000070000000300000002000000013f011f390047' +
      'c03b41f90047c0402628000c96902828001098a800042a2800149aa800082c03' +
      '6a00000444862e046a000004448724056a0000044482be826500002213fc0001' +
      '0047c03bbc876500000a20032204600000282004220344816000001e13fc0002' +
      '0047c03bbc826500000c20032205448160000006200522034a806a0000064480' +
      '44810c80000003e86c00000e13d70047c03b70ff60000024610003fa72054a80' +
      '6a00000472fbd0814c7c08000000000a32fc0757610002d07000548f321f4e75' +
      '3f014fefffe041f90047c0407c002a3c7fffffff78002030640c90b064006a00' +
      '000444802430641894b064006a0000044482d082b085640000062a0038065246' +
      '0c4600036500ffd07c007e014a446600000a7c017e026000000c0c4400016600' +
      '00047e023f4600183f47001a2030640c90b064002e802030740c90b074002f40' +
      '00042030641890b064002f4000082030741890b074002f40000c7c03204f2018' +
      '6a00000444800c800007ffff6200011a51ceffec2a174c2f5c04000c222f0004' +
      '4c2f1c0000089a819980da85d98441d761000100242f000c6100010c48e7c000' +
      '41ef0010610000ec242f000c610000f84cdf00c09e819d806100010e690000ca' +
      '2f40001041ef0008610000c82417610000d648e7c00041ef0008610000b6242f' +
      '0010610000c24cdf00c09e819d80610000d8690000942f400014302f00180640' +
      '075832c0202f000890af00106100016c302f001a0640075832c0202f000c90af' +
      '00146100015641ef0010610000667403d281d18051cafffa610001085280e288' +
      '0c390049fffeaa3e660000184c3c00000000000a06800000007f4c7c00000000' +
      '00fe41f9fffe92d410fc001220fc4b72656920fc7320442010fc002072006100' +
      '01b270006000000470ff4fef0020321f4e7522104c011c00262800044c033c02' +
      'd283d1824e752f0326026a00000444834c0300004c031403d0834a826a000006' +
      '44814080261f4e7548e70c0024055bc3488348c3b8836700000ee284e295e286' +
      'e2976000ffe84a856600000a003c00026000004a4c457c066900004224066a00' +
      '0004448226056a00000444839682b4836500000cbb866b000004548753872007' +
      '6a00000444870c87010000006500000a003c000260000006023c00fd4cdf0030' +
      '4e7548e70f002c002e017000283c400000002a008a8422054c051402b4866200' +
      '000e65000008b287620000042005e28c6600ffe04cdf00f04e750c390049fffe' +
      'aa3e6700007848e71c002a3c000003e84a806a000008448032fc072d4c450004' +
      '76004c7c00020000000a3f0252434a806600fff0341f0642073032c253436600' +
      'fff432fc072e20044c3c00000000000a4c4500040640073032c052430c430003' +
      '6500ffe40c85000003e86700000a0c4300056500ffd24cdf00384e7548e71c00' +
      '4a806a000008448032fc072d4c3c0402000001f406800000003f640000045282' +
      '4c7c04020000007f2a3c000186a06000ff6c48e7180076004a8167000004762b' +
      '4a806a0000064480762d720811bc0020100051c9fff841e8000978024c7c0002' +
      '0000000a06020030110251ccfff0113c002e4c7c00020000000a060200301102' +
      '4a806600ffee4a036700000411034cdf00184e7548e71c00780024016a000004' +
      '44828480670000440c82080000006400000cd080d281d4826000ffee41fa0034' +
      '7a002400eaa22601eaa34a816f00000cd0839282d898600000089083d2829898' +
      '52450c4500186500ffda20044cdf00384e750006ddd000040db30002244a0001' +
      '165200008bb3000045eb000022f80000117c000008be0000045f000002300000' +
      '01180000008c0000004600000023000000110000000900000004000000020000' +
      '000100000001000000000000000000000000' };
  const PROBE_NGE = { head: 0x00100020, sum: [0x20, 0x1d000], sumAt: 0x14, call: 0x530c,
    old: '4eb9001041ce', jump: '4eb900118000', code: 0x18000, filler: [0x1c000, 0x1d000],
    bin: '302f000c0c40f001650000da0440f001320057410c4100026200009ac2fc0014' +
      '41f900fe92c0d0c172001210670000860c010013627e610000a061000060665a' +
      '206f00085688720843fa02670c28004bfffe66045588603c43fa02510c10004d' +
      '670a43fa024d0c10004b6606720561245d885e88720443fa02420c2800500001' +
      '6710720843fa02390c28007a0001660a6002528810d951c9fffc4e7520790000' +
      '819491fc001800227200323900180022b1c14e7561e641fa0118670441fa002c' +
      '72001210671e4a40670841f01001534060ee226f00086004226f000c12d851c9' +
      'fffc4e754ef9001041ce102020202058202020202020204e756c6c1020202020' +
      '59202020202020204e756c6c10202020205a202020202020204e756c6c112020' +
      '4d697474652020322050756e6b74651120204b726569732020332050756e6b74' +
      '6511526f746174696f6e20322050756e6b746511526f746174696f6e206c6f65' +
      '736368656e0e7a752d202020202020727565636b1220416e74617374656e3344' +
      '2d54617374657211202058204e756c6c2020526f742e20585911202059204e75' +
      '6c6c2020526f742e20585911202058204e756c6c2020526f742e205a58112020' +
      '5a204e756c6c2020526f742e205a5800102020202058202020202020205a6572' +
      '6f102020202059202020202020205a65726f10202020205a202020202020205a' +
      '65726f11202043656e747265203220706f696e7473112020436972636c652033' +
      '20706f696e747311526f746174696f6e203220706f696e747310526f74617469' +
      '6f6e202020636c656172046261636b122050726f62696e67202033442070726f' +
      '626511202058205a65726f2020526f742e20585911202059205a65726f202052' +
      '6f742e20585911202058205a65726f2020526f742e205a581120205a205a6572' +
      '6f2020526f742e205a580043656e747265436972636c65204420506f696e7474' +
      '6f6f20636c6f7365' };
  const unhex = (h) => Uint8Array.from(h.match(/../g), (x) => parseInt(x, 16));
  function lowerFiller(bank, start, need) {
    let q = start;
    while (need) { const k = Math.min(need, 0xff); bank[q++] = 0xff - k; need -= k; }
    return q - start;
  }
  function blankOrThrow(bank, areas) {
    for (const [lo, hi] of areas) for (let p = lo; p < hi; p++) if (bank[p] !== 0xff) throw new Error(t('err.filler'));
  }
  const is = (now, x) => (x.old ? hex(now) === x.old : crc32(now) === x.crc);
  const own = (x) => (/^[0-9a-f]+$/.test(x) ? unhex(x) : b64(x));
  function modProbe(chips, version) {
    const v = SETS[version || V707], { probe, label } = v, ids = v.kdepr, [G, H] = v.nge;
    for (const id of ids.concat(v.nge)) if (!chips[id]) throw new Error(t('err.probeChips'));
    // NPP
    const bank = nppBank(chips, ids), target = sum16(bank, 0, NPP_BANK);
    const cur = bank.slice(probe.hook, probe.hook + 10);
    if (hex(cur) === probe.jump) throw new Error(t('err.probeTwice'));
    if (!is(cur, probe)) throw new Error(t('err.probeHook'));
    const code = own(probe.bin);
    blankOrThrow(bank, [[probe.code, probe.code + code.length], probe.filler]);
    bank.set(code, probe.code);
    bank.set(unhex(probe.jump), probe.hook);
    const fill = lowerFiller(bank, probe.filler[0], (sum16(bank, 0, NPP_BANK) - target) & 0xffff);
    if (sum16(bank, 0, NPP_BANK) !== target) throw new Error(t('err.compensate'));
    // NGE: H even, G odd
    const g = chips[G], h = chips[H], nb = new Uint8Array(0x20000);
    for (let i = 0; i < 0x10000; i++) { nb[2 * i] = h[i]; nb[2 * i + 1] = g[i]; }
    const nsum = () => sum16(nb, label.sum[0], label.sum[1]);
    const ntarget = (nb[label.sumAt] << 8) | nb[label.sumAt + 1];
    if (rd32(nb, 12) !== label.head || nsum() !== ntarget) throw new Error(t('err.probeNge'));
    const call = nb.slice(label.call, label.call + 6);
    if (hex(call) === label.jump) throw new Error(t('err.probeTwice'));
    if (!is(call, label)) throw new Error(t('err.probeNge'));
    const ncode = own(label.bin);
    blankOrThrow(nb, [[label.code, label.code + ncode.length], label.filler]);
    nb.set(ncode, label.code);
    nb.set(unhex(label.jump), label.call);
    const nfill = lowerFiller(nb, label.filler[0], (nsum() - ntarget) & 0xffff);
    if (nsum() !== ntarget) throw new Error(t('err.compensate'));
    const out = splitNpp(bank, ids);
    out[H] = new Uint8Array(0x10000); out[G] = new Uint8Array(0x10000);
    for (let i = 0; i < 0x10000; i++) { out[H][i] = nb[2 * i]; out[G][i] = nb[2 * i + 1]; }
    return { chips: out, report: { codeBytes: code.length, fillerBytes: fill, ngeCodeBytes: ncode.length, ngeFillerBytes: nfill } };
  }

  // ---------------------------------------------------------------- additional mods (modules)
  // Every module has a fixed place in the blank part of the ROM and a header.
  // One small base per card looks which modules are there and calls them, so
  // each can be chosen alone or with any other. `ids`: all chosen ones at once.
  // Source: emulator/d11/extra/, tables: emulator/d11/extra_mods.py.
  const EXTRA = ['saver', 'fault', 'msgs', 'calc', 'prog', 'life', 'vers', 'view', 'dia'];
  function extraChips(v, ids) {
    const m = ids.map((id) => v.extra.mods[id]);
    return [].concat(m.some((x) => x.npp.length || x.page) ? v.kdepr : [], m.some((x) => x.nge.length) ? v.nge : []);
  }
  function modExtra(chips, ids, version) {
    const v = SETS[version || V707], x = v.extra, need = extraChips(v, ids), [G, H] = v.nge, report = { modules: 0, bytes: 0 };
    for (const id of need) if (!chips[id]) throw new Error(t('err.extraChips'));
    const put = (bank, card, names, sum, target) => {
      blankOrThrow(bank, [card.filler]);
      for (const n of names) {
        const c = x.code[n], code = b64(c.bin);
        blankOrThrow(bank, [[c.at, c.at + code.length]]);
        bank.set(code, c.at); report.modules++; report.bytes += code.length;
      }
      for (const [at, crc, bytes] of card.hooks.concat(...names.map((n) => x.code[n].hooks || []))) {
        const b = unhex(bytes);
        if (crc32(bank.subarray(at, at + b.length)) !== crc) throw new Error(t('err.extraHook'));
        bank.set(b, at);
      }
      lowerFiller(bank, card.filler[0], (sum() - target) & 0xffff);
      if (sum() !== target) throw new Error(t('err.compensate'));
    };
    const list = (k) => ids.flatMap((id) => x.mods[id][k]), out = {};
    if (need.includes(G)) {
      const nb = new Uint8Array(0x20000), g = chips[G], h = chips[H], n = x.nge, sum = () => sum16(nb, n.sum[0], n.sum[1]);
      for (let i = 0; i < 0x10000; i++) { nb[2 * i] = h[i]; nb[2 * i + 1] = g[i]; }
      const target = (nb[n.sumAt] << 8) | nb[n.sumAt + 1];
      if (rd32(nb, 12) !== n.head || sum() !== target) throw new Error(t('err.extraHook'));
      put(nb, n, ['nge_base'].concat(list('nge')), sum, target);
      out[H] = new Uint8Array(0x10000); out[G] = new Uint8Array(0x10000);
      for (let i = 0; i < 0x10000; i++) { out[H][i] = nb[2 * i]; out[G][i] = nb[2 * i + 1]; }
    }
    if (need.includes(v.kdepr[0])) {
      const bank = nppBank(chips, v.kdepr), sum = () => sum16(bank, 0, NPP_BANK);
      put(bank, x.npp, ['npp_base'].concat(list('npp')), sum, sum());
      Object.assign(out, splitNpp(bank, v.kdepr));
    }
    return { chips: out, report };
  }

  const NSI_BASE = 0x80000;

  // ---------------------------------------------------------------- mod: live link (D11 Link)
  // Source: emulator/d11/nsi_livelink.s, builder nsi_livelink.py. The bytes
  // at the hooks are checked by CRC-32: no firmware bytes in this file.
  const LIVE = { code: 0x9f000, hooks: [               // [address, length, CRC-32, entry, opcode, rest]
    [0x085a56, 6, 0x3d51b7f8, 0x9f000, '4ef9', ''],            // telegram check
    [0x080d32, 6, 0x04da207e, 0x9f6ec, '4ef9', ''],            // dispatcher idle
    [0x086f70, 6, 0x3d919ea1, 0x9f7ce, '4eb9', ''],            // name check of a received file
    [0x08f392, 10, 0x461106d2, 0x9f814, '4eb9', '60000012'],   // T NB
    [0x080d0e, 10, 0x8632d826, 0x9f798, '4ef9', '4e714e71'],   // job pending: device back
    [0x083552, 6, 0xb9c0995a, 0x9f866, '4eb9', ''],            // T WA
    [0x080cb0, 6, 0x894d61ef, 0x9f9ce, '4eb9', ''],            // queue emptied for a job: receiver too
    [0x080cd8, 6, 0x28bd4665, 0x9f9fc, '4eb9', ''],            // the same, other port
    [0x094b36, 6, 0x894d61ef, 0x9f9ce, '4eb9', ''],            // the same, port setup
    [0x094b5e, 6, 0x28bd4665, 0x9f9fc, '4eb9', ''],            // the same, other port
    [0x08eba2, 6, 0xe0cfbff5, 0x9fa2a, '4eb9', ''],            // start of the request lost: again
    [0x08ec98, 6, 0xe0cfbff5, 0x9fa2a, '4eb9', ''],            // the same for answers
    [0x09279e, 8, 0x6b146cd8, 0x9fa72, '4eb9', '4e71'],        // transmitter off while a telegram comes in
    [0x0935ea, 8, 0x6c79a8c1, 0x9fa98, '4eb9', '4e71'],        // the same, other port
    [0x08e4d4, 6, 0x18e8b9c7, 0x9fabe, '4eb9', ''],            // answer to TDPP: skip a crossing question
    [0x08ee58, 6, 0x18e8b9c7, 0x9fabe, '4eb9', ''],            // the same, Nachladen
    [0x08f8e6, 6, 0x18e8b9c7, 0x9fabe, '4eb9', ''],            // the same, RDPP
    [0x085914, 6, 0x8706f465, 0x9f38c, '4eb9', ''],            // waiting for a character: following error (R AX)
    [0x08e7e8, 6, 0x8706f465, 0x9f38c, '4eb9', ''],            // the same within a transmission
  ] };
  function nsiHooks(chips, payload, mod, sumOk, [A, B]) {
    const a = chips[A], b = chips[B], bank = new Uint8Array(0x20000);
    for (let i = 0; i < 0x10000; i++) { bank[2 * i] = b[i]; bank[2 * i + 1] = a[i]; }
    const start = rd32(bank, 12), end = rd32(bank, 16), sum = () => sum16(bank, start - NSI_BASE, end - NSI_BASE + 1);
    if (start !== 0x80020 || end !== 0x9ffff || !sumOk((bank[20] << 8) | bank[21], sum)) throw new Error(t('err.nsiHead'));
    const off = mod.code - NSI_BASE;
    for (let i = 0; i < payload.length; i++) if (bank[off + i] !== 0xff) throw new Error(t('err.nsiSpace'));
    for (const [addr, len, crc, entry, op, rest] of mod.hooks) {
      const at = addr - NSI_BASE;
      if (crc32(bank.subarray(at, at + len)) !== crc) throw new Error(t('err.nsiHook'));
      bank.set(unhex(op + entry.toString(16).padStart(8, '0') + rest), at);
    }
    bank.set(payload, off);
    const s = sum();
    bank[20] = s >> 8; bank[21] = s & 0xff;
    const oa = new Uint8Array(0x10000), ob = new Uint8Array(0x10000);
    for (let i = 0; i < 0x10000; i++) { ob[i] = bank[2 * i]; oa[i] = bank[2 * i + 1]; }
    return { chips: { [A]: oa, [B]: ob }, report: { payloadBytes: payload.length, checksum: s.toString(16).toUpperCase().padStart(4, '0') } };
  }
  // `sum`: the checksum of the original: only on an unchanged NSI
  function modLive(chips, version) {
    const v = SETS[version || V707];
    return nsiHooks(chips, b64(v.live.bin), v.live, (stored) => stored === v.live.sum, v.nsi);
  }

  // ---------------------------------------------------------------- mod: baud rate extension
  // Works alone and on top of every other mod. NSI: the two rates themselves,
  // and with the live link also switching by the PC (the first hook is then
  // the live link's own jump). NPP: KONFIG I/O offers 38400 and 57600; the
  // free places come from texts that exist twice, the ROM sum stays the same.
  // Source: emulator/d11/nsi_baud.s, nsi_baud.py, npp_baud_patch.py.
  const BAUD_TELE = { addr: 0x085a56, original: 0x3d51b7f8 };
  const BAUD = { code: 0x9e200, hooks: [
    [0x085a56, 6, 0xdad922a1, 0x9e200, '4ef9', ''],            // telegram check, passed on to the live link
    [0x085908, 6, 0xe0cfbff5, 0x9e4a0, '4eb9', ''],            // idle listener
    [0x094f08, 6, 0x3495232a, 0x9e36c, '4eb9', ''],            // start
    [0x094ad4, 10, 0x7150e0e4, 0x9e4ea, '4ef9', '4e714e71'],   // port setup
    [0x09441a, 10, 0x56d9150b, 0x9e608, '4ef9', '4e714e71'],   // 100 ms tick
    [0x094e20, 8, 0x54e96cfb, 0x9e6a6, '4ef9', '4e71'],        // put into a send queue: store, then count
    [0x095298, 6, 0x9da3f6fd, 0x9e624, '4ef9', ''],            // task switch
    [0x090364, 6, 0x130012fc, 0x9e38a, '4eb9', ''],            // operator panel served: the PC line waits
    [0x0925ba, 8, 0x1319e333, 0x9e768, '4ef9', '4e71'],        // interrupt: short way for plain characters and noise
  ] };
  const BAUD_NPP = ['NPP_E', 'NPP_F', 'NPP_G', 'NPP_H'];
  const BAUD_MENU = {                                          // offsets in bank 0x080000
    patch: [                                                   // [offset, CRC-32, new bytes]
      [0x008a08, 0x8da2625a, '006e'],
      [0x008a70, 0xdfcb141f, '00088d37'],
      [0x008b46, 0xfe7fe0aa, '00088cfb'],
      [0x008bb6, 0xa0a119a4, '00088ce2'],
      [0x008bde, 0x49c2bc91, '00088ce4'],
      [0x008bca, 0x4eaf7888, '00088d0d'],
      [0x008ad4, 0xea7ebce5, '00088d41'],
      [0x008d0d, 0x0f29ab02, '312e3500'],
      [0x008d25, 0x94d16506, '0000000000'],
      [0x008d35, 0xc0175631, '353736303000'],
      [0x008d41, 0xb7179505, '3338343030000000'],
      [0x00871a, 0xf2dbb1d5, '143b200460120001020104050606080c090b0a0d0e0f0000'],
      [0x0087aa, 0x748aded5, '143b20046012000104030405060808090b0d0c0a0e0f0000'],
      [0x009d89, 0xdbb4a3a6, '0d'],
    ],
    dead: [0x8730, 0x8731, 0x87c0, 0x87c1, 0x8d25, 0x8d26, 0x8d27, 0x8d28, 0x8d29, 0x8d47, 0x8d48],    // unused bytes: raise the sum
    padding: [0x8cde, 0x8cdf, 0x8d61, 0x8d62, 0x8d63],                 // 0xFF between functions: lower it
  };
  function modBaudMenu(chips, version) {
    const v = SETS[version], menu = v.menu, ids = v.baudNpp;
    for (const id of ids) if (!chips[id]) throw new Error(t('err.baudChips'));
    const bank = nppBank(chips, ids), target = sum16(bank, 0, NPP_BANK);
    for (const [at, crc, bytes] of menu.patch) {
      const b = unhex(bytes);
      if (crc32(bank.subarray(at, at + b.length)) !== crc) throw new Error(t('err.baudMenu'));
      bank.set(b, at);
    }
    if (menu.filler) {                                          // blank tail of the bank: only lowers the sum
      blankOrThrow(bank, [menu.filler]);
      lowerFiller(bank, menu.filler[0], (sum16(bank, 0, NPP_BANK) - target) & 0xffff);
      if (sum16(bank, 0, NPP_BANK) !== target) throw new Error(t('err.compensate'));
      return splitNpp(bank, ids);
    }
    for (const a of menu.padding) if (bank[a] !== 0xff) throw new Error(t('err.baudMenu'));
    let need = (target - sum16(bank, 0, NPP_BANK)) & 0xffff;
    if (need < 0x8000) {
      for (const a of menu.dead) { const k = Math.min(need, 255 - bank[a]); bank[a] += k; need -= k; }
    } else {
      need = 0x10000 - need;
      for (const a of menu.padding) { const k = Math.min(need, 255); bank[a] -= k; need -= k; }
    }
    if (sum16(bank, 0, NPP_BANK) !== target) throw new Error(t('err.compensate'));
    return splitNpp(bank, ids);
  }
  // chips: originals, or the result of other mods; `live`: the live link is in it
  function modBaud(chips, live, version) {
    const v = SETS[version || V707], [a, b] = v.nsi.map((id) => chips[id]), { baud, tele } = v, at = (tele.addr - NSI_BASE) / 2;
    const now = crc32(Uint8Array.from([0, 1, 2].flatMap((i) => [b[at + i], a[at + i]])));
    if (live ? now === tele.original : now !== tele.original) throw new Error(t('err.nsiHook'));
    const mod = { code: baud.code, hooks: baud.hooks.filter((h) => live || h[0] !== tele.addr) };
    const r = nsiHooks(chips, b64(baud.bin), mod, (stored, sum) => stored === sum(), v.nsi);
    return { chips: Object.assign(r.chips, modBaudMenu(chips, version || V707)), report: r.report };
  }

  // ---------------------------------------------------------------- numbers of the two versions
  const PAY = root.D11Payloads || (typeof require === 'function' ? require('./payloads.js') : null);
  const SETS = {
    [V707]: {
      kdepr: KDEPR_BANKS[V707].chips, nsi: ['NSI_A', 'NSI_B'], nge: ['NGE_G', 'NGE_H'], texts: ['NGE_P', 'NGE_Q'], baudNpp: BAUD_NPP,
      probe: PROBE, label: PROBE_NGE, live: Object.assign({ sum: 0xd937, bin: PAY.bin.nsi_live }, LIVE),
      baud: Object.assign({ bin: PAY.bin.nsi_baud }, BAUD), tele: BAUD_TELE, menu: BAUD_MENU, extra: PAY.extra,
    },
    [V4274]: Object.assign({
      kdepr: KDEPR_BANKS[V4274].chips, nsi: ['NSI4_A', 'NSI4_B'], nge: ['NGE4_G', 'NGE4_H'], texts: ['NGE4_P', 'NGE4_Q'],
      baudNpp: ['NPP4_N', 'NPP4_O', 'NPP4_P', 'NPP4_Q'],
    }, PAY.v4274),
  };

  // ---------------------------------------------------------------- versions and identification
  // One number per mod and firmware version: goes up with every change of what
  // the mod puts into the EPROMs. tests/test_mods.js keeps a CRC of each and
  // fails when the contents change but the number does not. 0.x: not yet
  // proven on a machine.
  const VERSIONS = {
    [V707]: { params: '0.2', probe: '0.7', live: '0.21', baud: '0.9', saver: '0.4', fault: '0.4', msgs: '0.4', prog: '0.4', life: '0.4', calc: '0.2', vers: '0.5', view: '0.3', dia: '0.2' },
    [V4274]: { params: '0.2', probe: '0.7', live: '0.21', baud: '0.9', saver: '0.4', fault: '0.4', msgs: '0.4', prog: '0.4', life: '0.4', calc: '0.2', vers: '0.5', view: '0.3' },
  };
  // The menu part of the baud rate extension (NPP) has its own number: 0.7 to 0.9 changed the NSI only.
  const BAUD_MENU_VERSION = '0.6';
  // order and names as on the version page of the control (extra/nge_vers.s)
  const NAMES = { params: 'Parameter', probe: '3D-Taster', live: 'Live-Link', baud: 'Baudrate', saver: 'Schoner', fault: 'Fehler', msgs: 'Meldungen',
    prog: 'Fortschritt', life: 'Standzeit', calc: 'Rechnen', dia: 'Zyklen', vers: 'Versionen', view: 'Satzanzeige' };
  const MARK = 'D11-MOD ';
  // EPROMs without a blank place for the text: recognised by their CRC-32 (0.4 is the same as 0.5)
  const FIXED = { 'd72072d2': '7.07 NPP E 74E5 Baudrate 0.6', 'dcacaaff': '7.07 NPP F 74E5 Baudrate 0.6', '434b742c': '7.07 NPP G 74E5 Baudrate 0.6', 'cae48b4': '7.07 NPP H 74E5 Baudrate 0.6',
    '10d75308': '7.07 NPP E D615 Baudrate 0.5', 'ef5bcb02': '7.07 NPP F D615 Baudrate 0.5', '41e6464': '7.07 NPP G D615 Baudrate 0.5', '34d270ac': '7.07 NPP H D615 Baudrate 0.5' };
  const id4 = (x) => x.toString(16).toUpperCase().padStart(4, '0');
  const letters = (ids) => ids.map((id) => BY_ID[id].chip);
  // Every group of EPROMs read together gets an identification of 4 characters
  // from its contents: same contents, same characters. Chips of one group with
  // different ones do not belong together.
  // -> [{ card, ids, id, mods: [{ id, name, version }] }]; writes it into `out`
  function stamp(out, sel, version) {
    const v = SETS[version], groups = [];
    for (const [key, card] of [['nsi', 'NSI'], ['kdepr', 'NPP'], ['baudNpp', 'NPP'], ['nge', 'NGE']]) {
      const ids = v[key], at = v.extra.stamp[key];
      if (!ids.every((id) => out[id])) continue;
      const all = new Uint8Array(ids.reduce((n, id) => n + out[id].length, 0));
      ids.reduce((n, id) => { all.set(out[id], n); return n + out[id].length; }, 0);
      const crc = crc32(all), id = (crc >>> 16) ^ (crc & 0xffff);
      const mods = Object.keys(NAMES).filter((m) => sel.includes(m) && (key === 'nsi' && m === 'vers' ? true : MODS.find((x) => x.id === m).chips[version].includes(ids[0])))
        .map((m) => ({ id: m, name: NAMES[m], version: key === 'baudNpp' && m === 'baud' ? BAUD_MENU_VERSION : VERSIONS[version][m] }));
      groups.push({ card, ids, id: id4(id), mods });
      if (!at) continue;
      // lane of each chip in the bank the processor reads
      const wide = ids.length, lane = (x) => (wide === 4 ? BY_ID[x].lane : 1 - ids.indexOf(x)), get = (o) => out[ids.find((x) => lane(x) === o % wide)];
      const read = (o) => get(o)[Math.floor(o / wide)], put = (o, b) => { if (read(o) !== 0xff) throw new Error(t('err.filler')); get(o)[Math.floor(o / wide)] = b; };
      const sum = () => { let s = 0; for (const x of ids) for (const b of out[x]) s += b; return s & 0xffff; }, before = sum();
      if (at.record) {
        const rec = [id >> 8, id & 0xff].concat(Object.keys(NAMES).map((m) => { const x = mods.find((y) => y.id === m), n = x && x.version.split('.').map(Number); return n ? n[0] * 64 + n[1] : 0; }));
        if (!rec[14]) rec.length = 14;                          // `view` (NGE only) came later: blank = not there
        rec.forEach((b, i) => put(at.record + i, b));
      }
      for (const x of ids) {
        const text = `${MARK}${version} ${card} ${BY_ID[x].chip} ${id4(id)} ${mods.map((m) => m.name + ' ' + m.version).join(', ')} `;
        for (let i = 0; i < text.length; i++) put(at.text + wide * i + lane(x), text.charCodeAt(i));
      }
      if (at.filler) {                                          // NPP: the ROM sum stays as it was
        let need = (sum() - before) & 0xffff;
        for (let o = at.filler[0]; need; o++) { if (o >= at.filler[1]) throw new Error(t('err.compensate')); const k = Math.min(need, 0xff); put(o, 0xff - k); need -= k; }
        if (sum() !== before) throw new Error(t('err.compensate'));
      } else if (key === 'nsi') {                               // NSI: the sum in the header is set anew
        const [a, b] = ids.map((x) => out[x]), o = 10;          // word at 0x80014, range from the header 0x80020..0x9FFFF
        const s = sum(), head = Array.from({ length: 16 }, (_, i) => a[i] + b[i]).reduce((x, y) => x + y), n = (s - head) & 0xffff;
        b[o] = n >> 8; a[o] = n & 0xff;
      }
    }
    return groups;
  }
  // text of a modded EPROM (a file read back), or null
  function identify(data) {
    const f = FIXED[crc32(data.subarray(0, 0x20000)).toString(16)];
    if (f) return f;
    const m = Array.from(MARK, (c) => c.charCodeAt(0));
    for (let i = 0; i + m.length < data.length; i++) {
      if (data[i] !== m[0] || !m.every((c, k) => data[i + k] === c)) continue;
      let e = i; while (e < data.length && data[e] >= 0x20 && data[e] < 0x7f) e++;
      return String.fromCharCode(...data.subarray(i + m.length, e)).trim();
    }
    return null;
  }
  // The package of all chosen mods. `given`: { values, lists } of the parameter file.
  function build(chips, sel, version, given) {
    const out = {}, src = () => Object.assign({}, chips, out), reports = {}, has = (id) => sel.includes(id);
    const take = (id, r) => { Object.assign(out, r.chips); reports[id] = r.report; };
    if (has('params')) take('params', modKdepr(src(), given.values, version, given.lists));
    if (has('probe')) take('probe', modProbe(src(), version));
    if (has('live')) take('live', modLive(src(), version));
    if (has('baud')) take('baud', modBaud(src(), has('live'), version));
    const more = EXTRA.filter(has);
    if (more.length) take('extra', modExtra(src(), more, version));
    if (has('vers') && (has('live') || has('baud'))) {           // the NSI tells the version page its mods, too
      const v = SETS[version];
      take('nsi', nsiHooks(src(), b64(v.extra.nsi.bin), v.extra.nsi, (stored, sum) => stored === sum(), v.nsi));
    }
    return { chips: out, reports, groups: stamp(out, sel, version) };
  }

  // ---------------------------------------------------------------- mod catalogue
  const langDir = () => (I18N && I18N.lang === 'en' ? 'en/' : '');   // pictures: German in img/x, English in img/x/en
  const SHOTS = { saver: ['saver'], fault: ['fault'], msgs: ['msgs'], calc: ['calc'], prog: ['prog_line', 'prog_page'], life: ['life_page', 'life_warn'], vers: ['vers_page'], view: ['view_run', 'view_idle'], dia: ['dia_list', 'dia_boss', 'dia_slot', 'dia_block'] };
  const chipsOf = (f) => Object.fromEntries(Object.entries(SETS).map(([v, x]) => [v, f(x)]));
  const status = (id) => t('mod.version', VERSIONS[V707][id] === VERSIONS[V4274][id] ? VERSIONS[V707][id] : Object.entries(VERSIONS).filter(([, x]) => x[id]).map(([v, x]) => x[id] + ' (' + v + ')').join(', ')) + ' · ' + t('mod.' + id + '.status');
  // Versions that ran on a machine (EPROMs in the control, it starts and works). Shown green, all others
  // yellow; a new version number turns yellow by itself until it is entered here.
  const RUNS = {
    [V707]: { params: '0.2', probe: '0.7', live: '0.21', baud: '0.9', saver: '0.4', fault: '0.4', msgs: '0.4', calc: '0.2', prog: '0.4', life: '0.4', vers: '0.5', view: '0.3', dia: '0.1' },
    [V4274]: {},
  };
  const runs = (id, version) => !!VERSIONS[version][id] && RUNS[version][id] === VERSIONS[version][id];
  const MODS = [
    {
      id: 'params',
      get title() { return t('mod.params.title'); },
      get text() { return t('mod.params.text'); },
      get status() { return status('params'); },
      chips: chipsOf((v) => v.kdepr),
      needsParams: true,
    },
    {
      id: 'probe',
      get title() { return t('mod.probe.title'); },
      get text() { return t('mod.probe.text'); },
      get status() { return status('probe'); },
      chips: chipsOf((v) => v.kdepr.concat(v.nge)),
      // emulator screenshots (owner machine data, after the reference travel)
      shots: ['01_main', '02_menu', '03_null', '04_mitte_p2', '05_mitte', '06_kreis_p3',
        '07_kreis', '08_rot_xy', '09_rot_zx', '10_zu_kurz', '11_prog_g17', '12_prog_g18']
        .map((n) => ({ get src() { return 'img/probe/' + langDir() + n + '.png'; }, key: 'shot.probe.' + n.slice(3) })),
    },
    {
      id: 'live',
      get title() { return t('mod.live.title'); },
      get text() { return t('mod.live.text'); },
      get status() { return status('live'); },
      chips: chipsOf((v) => v.nsi),
      download: {
        hint: 'live.downloadHint', messages: true,
        files: [
          { href: 'download/D11-Link_0.19.16_Setup.exe', key: 'live.setup',
            sha256: '4f9465719c878d6cd9f93d6906b3c98a115d1b10237c6efe10fb9537962450ce' },
          { href: 'download/D11-Link_0.19.16_Windows.zip', key: 'live.download',
            sha256: '9e617553dcc69627581c90ac23efdafb3e16c3e517d431e64cd83009d8968293' },
        ],
      },
      // PC program D11 Link in its demo mode
      shotsTitle: 'shots.live.title', shotsHint: 'shots.live.hint', photo: true,
      shots: ['01_live', '02_programs', '03_compare', '04_tools', '05_zeros', '06_backup', '07_preview', '08_history', '09_parameters']
        .map((n) => ({ get src() { return 'img/live/' + langDir() + n + '.png'; }, key: 'shot.live.' + n.slice(3) })),
    },
    {
      id: 'baud',
      get title() { return t('mod.baud.title'); },
      get text() { return t('mod.baud.text'); },
      get status() { return status('baud'); },
      chips: chipsOf((v) => v.baudNpp.concat(v.nsi)),
      shots: [{ get src() { return 'img/baud/' + langDir() + '01_konfig_io.png'; }, key: 'shot.baud.menu' },
        { get src() { return 'img/live/' + langDir() + '10_speed.png'; }, key: 'shot.live.speed' }],
    },
  ].concat(EXTRA.map((id) => ({
    id, extra: true,
    get title() { return t('mod.' + id + '.title'); },
    get text() { return t('mod.' + id + '.text'); },
    get status() { return status(id); },
    chips: Object.fromEntries(Object.entries(SETS).filter(([, v]) => v.extra.mods[id]).map(([k, v]) => [k, extraChips(v, [id])])),
    shots: SHOTS[id].map((n) => ({ get src() { return 'img/extra/' + langDir() + n + '.png'; }, key: 'shot.extra.' + n })),
  })));

  // ---------------------------------------------------------------- message texts for D11 Link
  // The NGE turns an internal message code into text with a table in chips
  // P/Q (bank 0x180000): word offsets per code -> entry (count, offsets of
  // text pieces) -> piece (length, characters). Output: one line per code,
  // `hex code TAB text`, the file messages.tsv of D11 Link. Made in the
  // browser from the user's own chips; the texts are not part of this site.
  // the pair that is there: [P, Q] of one version, else null
  function textChips(chips) {
    const v = Object.values(SETS).find((x) => x.texts.every((id) => chips[id]));
    return v ? v.texts : null;
  }
  function messageTable(chips) {
    const [p, q] = (textChips(chips) || []).map((id) => chips[id]);
    if (!p || !q) throw new Error(t('err.msgChips'));
    const b = new Uint8Array(0x20000);
    for (let i = 0; i < 0x10000; i++) { b[2 * i] = q[i]; b[2 * i + 1] = p[i]; }
    const base = 0x26, w = (a) => (b[a] << 8) | b[a + 1], count = w(0x24);   // 2561 codes in 7.07, 2488 in 4.274B
    const lines = [];
    for (let code = 0; code < count; code++) {
      const e = base + w(base + 2 * code), n = w(e);
      if (n > 16) continue;
      let text = '';
      for (let i = 0; i < n; i++) {
        const a = base + w(e + 2 + 2 * i);
        text += String.fromCharCode(...b.subarray(a + 1, a + 1 + b[a]));
      }
      if (text) lines.push([code, text]);
    }
    if (!(lines.find((l) => l[0] === 0x94b) || ['', ''])[1].startsWith('7302:')) throw new Error(t('err.msgTable'));
    return { count: lines.length, text: lines.map(([c, x]) => c.toString(16).toUpperCase().padStart(4, '0') + '\t' + x + '\n').join('') };
  }

  // ---------------------------------------------------------------- parameter files
  // Any text format with M-numbers: %MPG tape/PAR export first, then a loose
  // "M01201 = 100" style. Decided by content, never by file name.
  function parseParams(bytes) {
    if (bytes.length < 200 || bytes.length > 4 << 20) throw new Error(t('err.size'));
    let bin = 0;
    for (let i = 0; i < Math.min(bytes.length, 8192); i++) { const c = bytes[i] & 0x7f; if (c < 9 || (c > 13 && c < 32 && c !== 4)) bin++; }
    if (bin > 40) throw new Error(t('err.binary'));
    let res;
    try { res = parseTap(bytes); res.format = '%MPG (TAP/PAR)'; }
    catch (e) {
      // broken off transfer: half the machine values must not go into the EPROMs
      if (e.cut) throw e;
      let s = ''; for (const b of bytes) s += String.fromCharCode(b & 0x7f);
      const values = {};
      for (const line of s.split(/\r\n|\r|\n/)) {
        const m = /^\s*M?(\d{5})\s*[=:;,\t ]\s*(.*?)\s*$/.exec(line);
        if (m && !(+m[1] in values)) values[+m[1]] = m[2].replace(/^"(.*)"$/, '$1');
      }
      res = { values, blocks: 0, warnings: [t('warn.lines') + (s.includes('%MPG') ? ': ' + e.message : '')], format: t('fmt.text') };
    }
    const mps = Object.keys(res.values).map(Number);
    const core = mps.filter((n) => n >= 1000 && n < 46000).length;
    if (mps.length < 100 || core < 80) throw new Error(t('err.few', mps.length));
    const npp = res.values[65012] || '';
    res.version = /4\.274/.test(npp) ? '4.274B' : /7\.0\d/.test(npp) ? '7.07' : null;
    res.ident = [res.values[65000], res.values[65033], res.values[65037]].filter(Boolean).join(' · ');
    res.npp = npp;
    return res;
  }

  // ---------------------------------------------------------------- zip (read + write)
  const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u8) { let c = 0xffffffff; for (const b of u8) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zipStore(files) {               // files: [{name, data:Uint8Array, packed: the same deflated, optional}]
    const enc = new TextEncoder(), parts = [], central = [];
    let off = 0;
    const d = new Date(), dt = ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)), dd = (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate());
    for (const f of files) {
      const name = enc.encode(f.name), crc = crc32(f.data), body = f.packed || f.data, n = body.length, how = f.packed ? 8 : 0, flag = /[^ -~]/.test(f.name) ? 0x0800 : 0;
      const h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, flag, true); h.setUint16(8, how, true);
      h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, crc, true); h.setUint32(18, n, true); h.setUint32(22, f.data.length, true);
      h.setUint16(26, name.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), name, body);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, flag, true); c.setUint16(10, how, true);
      c.setUint16(12, dt, true); c.setUint16(14, dd, true); c.setUint32(16, crc, true); c.setUint32(20, n, true); c.setUint32(24, f.data.length, true);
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
    if (e < 0) throw new Error(t('err.zip'));
    let p = dv.getUint32(e + 16, true);
    const count = dv.getUint16(e + 10, true), dec = new TextDecoder();
    for (let i = 0; i < count; i++) {
      if (dv.getUint32(p, true) !== 0x02014b50) throw new Error(t('err.zipDir'));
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

  // ---------------------------------------------------------------- target EPROM (optional)
  // A bigger EPROM type takes the original image several times in a row.
  // The board leaves the extra address lines at a fixed or floating level;
  // with the copies every value of them gives the same data. Sizes in bytes.
  const EPROMS = [
    { id: '27C512', size: 0x10000, pins: 28, label: '27C512 / W27C512 (64 KiB, DIP28)' },
    { id: '27C010', size: 0x20000, pins: 32, label: '27C010 / 27C1001 / W27C010 (128 KiB, DIP32)' },
    { id: '27C020', size: 0x40000, pins: 32, label: '27C020 / 27C2001 (256 KiB, DIP32)' },
    { id: '27C040', size: 0x80000, pins: 32, label: '27C040 / 27C4001 (512 KiB, DIP32)' },
  ];
  const ORIGINAL_EPROM = { 0x10000: '27C512', 0x20000: '27C010' };
  function epromChoices(size) { return EPROMS.filter((e) => e.size >= size); }
  function expandImage(data, eprom) {
    const e = EPROMS.find((x) => x.id === eprom);
    if (!e) throw new Error(t('err.eprom', eprom));
    if (e.size < data.length || e.size % data.length) throw new Error(t('err.epromSmall', eprom, data.length));
    const out = new Uint8Array(e.size);
    for (let o = 0; o < e.size; o += data.length) out.set(data, o);
    return { data: out, copies: e.size / data.length, eprom: e };
  }

  root.D11Mods = { BAUD_MENU_VERSION, blockRecords, buildBlock, grownRecord, EPROMS, ORIGINAL_EPROM, epromChoices, expandImage, parseParams, KNOWN, OTHER, KDEPR_BANKS, kdeprVersion, BY_ID, MODS, runs, sha256, b64, parseTap, modKdepr, modProbe, modLive, modBaud, modExtra, EXTRA, SETS, VERSIONS, NAMES, stamp, identify, build, textChips, messageTable, zipStore, unzip, encode, hex };
  if (typeof module !== 'undefined') module.exports = root.D11Mods;
})(typeof globalThis !== 'undefined' ? globalThis : this);
