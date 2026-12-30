/* Regression test against the verified reference builds.
 * Needs the owner's firmware archive (not in this repository):
 *   D11_ZIP=EPROM_Original.zip D11_TAP=machine.TAP node tests/test_mods.js
 * Without D11_ZIP only the firmware-free checks run.
 */
const fs = require('fs');
const assert = require('assert');
const M = require('../mods.js');
const P = require('../payloads.js');

const EXPECT = {
  // live link V0.21, same as emulator/d11/nsi_livelink.py (emulator-verified)
  nsi_live: { NSI_A: '977785f04a802be3fbeadd2202356fd4c93a3467643be007be3b474a469948f2', NSI_B: 'ee8b342bc463320c4a4ef97170b23451324abd7358988ab6b5f700c29ec8b44a' },
  // baud rate extension V0.9, same as emulator/d11/nsi_baud.py: alone and on top of the live link
  baud_menu: {
    NPP_E: '4107b772c7915d9657afb2ff312491bdcf3296b9c8cc2ada3455fcc8e9d5ccc5',
    NPP_F: '60ecc7271a2407ebf3a79b141d2e8eddd401174dabb820170b13107fd28b0418',
    NPP_G: '00bd6864d5b3dbe50b71ed774569be70f2a6e435ace14cb3898a0eb81baf2f3f',
    NPP_H: 'd953d0949c28530ff25c730a9d6623ced46e5a3911342df4029361497974f813',
  },
  baud_alone: { NSI_A: '3fde4a8f648bd75e81bed96fc3c54a67a2562c1e6d0d786f9b4fd7c485d0009f', NSI_B: '13e8420f1b131862ad5edd2abd3ea7193527e189d7ce77bdadb786ac4ac04de4' },
  baud_live: { NSI_A: '287328bebe664fc7b93848408e0726e2af421eaa299f92d7feb732f0b9d86b3f', NSI_B: '0f2bd4ac815868cfd4cfe5d10258a6e8077375dbb3b9b49ee10a9bd4ffd2965d' },
  // emulator-verified build from FP2A00B1_7.06_4B092.TAP
  kdepr_4b092: {
    NPP_L: '5935eeb181abe144828dc00e4323f9e69d98e781c8584331efee824114a9ab75',
    NPP_I: 'fd542ac330bc933c08be01ba06e27981745f83eaa4d1b3720ad606f0289456e5',
    NPP_K: '64b8878f2b5f55c5145633f4e341d172e8974c0f51fd4598a3d19fa8400f05f7',
    NPP_M: 'b533f1a4c358715aa031274a454b91a55a2ed43cd39704772e128114be9a3b51',
  },
  // same plus texts M65000/M65033..37 and table M03999 in moved blocks (emulator-verified)
  kdepr_4b092_full: {
    NPP_L: '686e24879668b33351a1bbc08e520fa42534140e25a7b140e4028d7855831803',
    NPP_I: '164cfcaf9e8774afc77670745144be7e7167fdf6675b44ff8070288f087c2508',
    NPP_K: '4f52169cde212cc3acdf56587b2d26ff014e3db812ed084d26b3965b47d3f1f6',
    NPP_M: 'e56ee66839007d7320ada719397abc9f69a1f13f9f5dec39140ca28d7867cdfb',
  },
  // 3D probe menu mod alone, same as emulator/d11/npp_probe_patch.py (emulator-verified)
  probe: {
    NPP_L: '90d68bf2d03a8be153c24177a0c9a5ff784c79482d09672f9d7fe4ef37f8f9e6',
    NPP_I: '7d23fd9e8751f24eee398bef95c80de5d2d365ea033ef12c63f177417a935020',
    NPP_K: 'c5e0ad865ed6a113267ca2ed7ae221dbbe2780ae6a4144b8dde29fe1e173283f',
    NPP_M: 'ccf681ffa4d6078d209178fba5ff28c338d01dd5b2ed659638118db44e023637',
    NGE_G: 'eda9645fe1c3a1b3562f06626b7be72d51a9a60c41eca174d14f0f2d2cd3ae62',
    NGE_H: 'bfd0d1d5899112ac94df964caec3d890c3d99b1503db1a960250a21bc60a8426',
  },
};

(async () => {
  // firmware-free checks
  assert.deepStrictEqual(Array.from(M.encode('-385.000', 4, [0, 0, 0, 0])), [0xff, 0xfa, 0x20, 0x18]);
  // grown records and block layout (as in the ROM and the owner CMOS)
  assert.strictEqual(M.hex(M.grownRecord(3999, '', ['', '-365000 +9', '+0 +0'])),
    '1502' + '0f9f' + 'fffa6e38' + '0009' + '00000000' + '0000' + '7fffffff' + '00');
  assert.strictEqual(M.hex(M.grownRecord(65033, 'FP 2A')), '0a02fe09' + '4650203241' + '00');
  {
    const blk = M.buildBlock([Uint8Array.from([9, 2, 0, 1, 0, 0, 0, 0, 0xff]), Uint8Array.from([6, 2, 0, 2, 0x30, 0])]);
    assert.strictEqual(M.hex(blk), '000000000000001a' + '0000' + '00' + '0902000100000000ff' + '00' + '060200023000');
    const bank = new Uint8Array(0x40); bank.set(blk, 0x10);
    assert.deepStrictEqual(M.blockRecords(bank, 0x10).map(M.hex), ['0902000100000000ff', '060200023000']);
  }
  assert.deepStrictEqual(Array.from(M.encode('0.032', 4, [0, 0, 0, 0])), [0, 0, 0, 0x20]);
  assert.deepStrictEqual(Array.from(M.encode('+4000', 4, [0, 0, 0, 0])), [0, 0, 0x0f, 0xa0]);
  assert.deepStrictEqual(Array.from(M.encode('C', 1, [0x30])), [0x43]);
  assert.deepStrictEqual(Array.from(M.encode('0', 1, [0x30])), [0x30]);
  assert.deepStrictEqual(Array.from(M.encode('-1', 2, [0, 0])), [0xff, 0xff]);
  assert.throws(() => M.encode('70000', 2, [0, 0]));
  const z = M.zipStore([{ name: 'a.txt', data: new TextEncoder().encode('hallo') }]);
  const back = await M.unzip(z);
  assert.strictEqual(new TextDecoder().decode(back[0].data), 'hallo');
  for (const k of ['nsi_live', 'nsi_baud']) assert.strictEqual(await M.sha256(M.b64(P.bin[k])), P.sha256[k]);
  const img = new Uint8Array(0x20000); img[0] = 1; img[0x1ffff] = 2;
  const x = M.expandImage(img, '27C040');
  assert.strictEqual(x.copies, 4);
  assert.strictEqual(x.data.length, 0x80000);
  for (const o of [0, 0x20000, 0x40000, 0x60000]) { assert.strictEqual(x.data[o], 1); assert.strictEqual(x.data[o + 0x1ffff], 2); }
  assert.throws(() => M.expandImage(img, '27C512'));
  assert.deepStrictEqual(M.epromChoices(0x20000).map((e) => e.id), ['27C010', '27C020', '27C040']);
  assert.deepStrictEqual(M.epromChoices(0x10000).map((e) => e.id), ['27C512', '27C010', '27C020', '27C040']);
  {
    const line = Array.from({ length: 200 }, (_, i) => `M${String(1000 + i).padStart(5, '0')} ${i}`), sum = (l) => (l.join('').replace(/ /g, '').split('').reduce((a, c) => a + c.charCodeAt(0), 0) & 0xffff).toString(16).toUpperCase();
    const b = ['%MPG04 (ACHSEN)', ...line], enc = (s) => new TextEncoder().encode(s), good = b.join('\r\n') + `\r\n?\r\n${sum(b)}\r\n`;
    assert.deepStrictEqual(M.parseParams(enc(good)).warnings, []);
    assert.strictEqual(M.parseParams(enc(good.replace('M01005 5', 'M01005 6'))).warnings.length, 1);
    // broken off in the middle: refused, not read line by line
    assert.throws(() => M.parseParams(enc(good.slice(0, 1800))), /MPG04/);
    assert.strictEqual(Object.keys(M.parseParams(enc(line.join('\n'))).values).length, 200);
  }
  // versions: complete, same number of mods as on the version page, live link says the same itself
  for (const [V, x] of Object.entries(M.VERSIONS)) {
    assert.deepStrictEqual(Object.keys(x).sort(), M.MODS.filter((m) => m.chips[V]).map((m) => m.id).sort());
    assert.deepStrictEqual(Object.keys(x).sort(), Object.keys(M.NAMES).filter((m) => M.MODS.find((y) => y.id === m).chips[V]).sort());
    for (const v of Object.values(x)) { const [a, b] = v.split('.').map(Number); assert(a < 4 && b < 64 && `${a}.${b}` === v, v); }
    const live = Buffer.from(M.b64(M.SETS[V].live.bin)).toString('latin1'), page = Buffer.from(M.b64(M.SETS[V].extra.code.nge_vers.bin)).toString('latin1');
    assert(live.includes(`MOD=${x.live} `) || live.includes(`MOD=${x.live}\0`), 'live link: version text');
    const names = Object.values(M.NAMES).join('\0') + '\0', [, en] = page.split(names);
    assert(en && en.replace(/\0*$/, '').split('\0').length === Object.keys(M.NAMES).length, 'version page: names'); // German, then English
  }
  console.log('firmware-free checks OK');

  if (!process.env.D11_ZIP) { console.log('D11_ZIP not set: firmware checks skipped'); return; }
  const chips = {};
  for (const f of await M.unzip(new Uint8Array(fs.readFileSync(process.env.D11_ZIP)))) {
    const k = M.KNOWN[await M.sha256(f.data)];
    if (k && !chips[k.id]) chips[k.id] = f.data;
  }
  assert.strictEqual(Object.keys(chips).length, 28, 'not all known chips found');
  {
    const r = M.modLive(chips);
    for (const id of ['NSI_A', 'NSI_B']) assert.strictEqual(await M.sha256(r.chips[id]), EXPECT.nsi_live[id], `live ${id}`);
    assert.throws(() => M.modLive(Object.assign({}, chips, r.chips)));
    console.log('live link matches the machine test package', r.report);
    for (const [live, src, want] of [[false, chips, EXPECT.baud_alone], [true, Object.assign({}, chips, r.chips), EXPECT.baud_live]]) {
      const x = M.modBaud(src, live), got = {};
      for (const id of Object.keys(x.chips)) got[id] = await M.sha256(x.chips[id]);
      assert.deepStrictEqual(got, Object.assign({}, want, EXPECT.baud_menu));
      assert.throws(() => M.modBaud(src, !live));
      assert.throws(() => M.modBaud(Object.assign({}, src, x.chips), live));
      console.log('baud rate extension', live ? 'on the live link' : 'alone', 'matches the emulator package', x.report);
    }
    // same table as `python -m d11.nge_messages` (hash only, the texts stay with the firmware)
    const m = M.messageTable(chips);
    assert.strictEqual(m.count, 2548);
    assert.strictEqual(await M.sha256(new TextEncoder().encode(m.text)), 'ab937c277eec66603a4865a9d9b686adc7d52e3f2226fcfceecf5837c297cf73');
    assert.throws(() => M.messageTable({ NGE_P: chips.NGE_P }));
    assert.throws(() => M.messageTable({ NGE_P: chips.NGE_Q, NGE_Q: chips.NGE_P }));
    console.log('message table', m.count, 'texts');
    const m4 = M.messageTable({ NGE4_P: chips.NGE4_P, NGE4_Q: chips.NGE4_Q });
    console.log('message table 4.274B', m4.count, 'texts');
  }
  {
    const r = M.modProbe(chips), got = {};
    for (const id of Object.keys(r.chips)) got[id] = await M.sha256(r.chips[id]);
    assert.deepStrictEqual(got, EXPECT.probe);
    assert.throws(() => M.modProbe(Object.assign({}, chips, r.chips)));
    console.log('probe matches the Python build', r.report);
  }
  // versions: a mod whose contents change needs a new number. Contents = the changed EPROMs of the mod alone.
  if (process.env.D11_TAP && /4B092/.test(process.env.D11_TAP)) {
    const tap = M.parseTap(new Uint8Array(fs.readFileSync(process.env.D11_TAP)));
    const crc = (list) => { let c = 0xffffffff; for (const u of list) for (const b of u) { c ^= b; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; } return ((c ^ 0xffffffff) >>> 0).toString(16); };
    const now = {}, all = M.MODS.map((m) => m.id);
    for (const V of Object.keys(M.VERSIONS)) for (const id of all.filter((k) => M.VERSIONS[V][k])) {
      const r = id === 'params' ? M.modKdepr(chips, tap.values, V, tap.lists) : id === 'probe' ? M.modProbe(chips, V) : id === 'live' ? M.modLive(chips, V) : id === 'baud' ? M.modBaud(chips, false, V) : M.modExtra(chips, [id], V);
      now[`${V} ${id}`] = [M.VERSIONS[V][id], crc(Object.keys(r.chips).sort().map((k) => r.chips[k]).concat(id === 'vers' ? [M.b64(M.SETS[V].extra.nsi.bin)] : []))].join(' ');
    }
    const file = require('path').join(__dirname, 'versions.json');
    if (process.env.D11_SETVERSIONS) fs.writeFileSync(file, JSON.stringify(now, null, 1) + '\n');
    assert.deepStrictEqual(now, JSON.parse(fs.readFileSync(file)), 'contents and version numbers: new contents need a new number');
    console.log('versions of', Object.keys(now).length, 'mods match their contents');
    // identification: text in every single EPROM, sums as the control checks them, nothing else changed
    for (const V of Object.keys(M.VERSIONS)) for (const sel of ((all) => [...all.map((id) => [id]), ['live', 'vers'], ['baud', 'vers'], ['live', 'baud', 'vers'], all.filter((id) => id !== 'vers'), all])(all.filter((k) => M.VERSIONS[V][k]))) {
      const S = M.SETS[V], b = M.build(chips, sel, V, tap), again = M.build(chips, sel, V, tap);
      assert.deepStrictEqual(b.groups, again.groups);
      const wide = (ids) => { const n = ids.length, out = new Uint8Array(n * b.chips[ids[0]].length); ids.forEach((id, k) => b.chips[id].forEach((x, i) => { out[n * i + (n === 4 ? M.BY_ID[id].lane : 1 - k)] = x; })); return out; };
      const sum = (u, lo, hi) => { let s = 0; for (let i = lo; i < hi; i++) s += u[i]; return s & 0xffff; };
      assert.deepStrictEqual(b.groups.flatMap((g) => g.ids).sort(), Object.keys(b.chips).sort());
      for (const g of b.groups) {
        for (const id of g.ids) for (const size of [b.chips[id].length, 0x80000]) {
          const text = M.identify(size > b.chips[id].length ? M.expandImage(b.chips[id], '27C040').data : b.chips[id]);
          assert.strictEqual(text, `${V} ${g.card} ${M.BY_ID[id].chip} ${g.id} ${g.mods.map((m) => m.name + ' ' + m.version).join(', ')}`);
          assert.strictEqual(M.identify(chips[id]), null);
        }
        const u = wide(g.ids);
        if (g.card === 'NPP') { const o = Object.assign({}, b.chips); Object.assign(b.chips, Object.fromEntries(g.ids.map((id) => [id, chips[id]]))); assert.strictEqual(sum(u, 0, u.length), sum(wide(g.ids), 0, u.length)); Object.assign(b.chips, o); }
        else assert.strictEqual(sum(u, 0x20, g.card === 'NSI' ? 0x20000 : 0x1d000), (u[0x14] << 8) | u[0x15]);
        const at = S.extra.stamp[Object.keys(S.extra.stamp).find((k) => S[k][0] === g.ids[0])];
        if (at && at.record) assert.strictEqual(((u[at.record] << 8) | u[at.record + 1]).toString(16).toUpperCase().padStart(4, '0'), g.id);
        if (g.ids[0] === S.baudNpp[0]) {                      // fixed values of the version page
          const c = Buffer.from(M.b64(S.extra.code.nge_vers.bin));
          assert(c.includes(Buffer.from('303c' + g.id, 'hex')), `BAUDID ${V}: ${g.id}`);
          assert(c.includes(Buffer.from([0x78, +M.BAUD_MENU_VERSION.split('.')[1]])), 'BAUDVER');
        }
      }
    }
    console.log('identification in the EPROMs: single mods and mixtures');
  }
  // additional mods: every selection, alone and on top of the others
  for (const V of ['7.07', '4.274B']) {
    if (!M.SETS[V].extra) { console.log(V, 'additional mods: not there yet'); continue; }
    const x = M.SETS[V].extra, [G, H] = M.SETS[V].nge, K = M.SETS[V].kdepr;
    const flat = (c) => { const nge = new Uint8Array(0x20000), npp = new Uint8Array(0x80000);
      for (let i = 0; i < 0x10000; i++) { nge[2 * i] = c[H][i]; nge[2 * i + 1] = c[G][i]; }
      K.forEach((id, k) => { for (let i = 0; i < 0x20000; i++) npp[4 * i + 3 - k] = c[id][i]; });
      return { nge, npp }; };
    const sum = (b, lo, hi) => { let s = 0; for (let i = lo; i < hi; i++) s = (s + b[i]) & 0xffff; return s; };
    const probe = M.modProbe(chips, V).chips;
    for (const [name, base] of [['original', {}], ['3D probe', probe]]) {
      const src = Object.assign({}, chips, base), before = flat(src);
      const EXTRA = M.EXTRA.filter((id) => M.SETS[V].extra.mods[id]);
      for (let mix = 1; mix < 1 << EXTRA.length; mix++) {
        const sel = EXTRA.filter((_, i) => mix >> i & 1), r = M.modExtra(src, sel, V), now = flat(Object.assign({}, src, r.chips));
        const need = new Set(sel.flatMap((id) => M.MODS.find((m) => m.id === id).chips[V]));
        assert.deepStrictEqual(Object.keys(r.chips).sort(), [...need].sort(), sel.join('+'));
        for (const c of ['nge', 'npp']) {
          const used = need.has(c === 'nge' ? G : K[0]), names = used ? [c + '_base', ...sel.flatMap((id) => x.mods[id][c])] : [];
          const ok = new Uint8Array(before[c].length);                       // places that may change
          if (used) {
            for (const [at, , b] of x[c].hooks.concat(...names.map((n) => x.code[n].hooks || []))) ok.fill(1, at, at + b.length / 2);
            ok.fill(1, ...x[c].filler);
            for (const n of names) { const code = M.b64(x.code[n].bin); ok.fill(1, x.code[n].at, x.code[n].at + code.length);
              assert.ok(Buffer.from(code).equals(Buffer.from(now[c].subarray(x.code[n].at, x.code[n].at + code.length)))); }
          }
          for (let i = 0; i < ok.length; i++) if (!ok[i] && now[c][i] !== before[c][i]) assert.fail(`${sel} ${c} ${i.toString(16)}`);
        }
        assert.strictEqual(sum(now.nge, ...x.nge.sum), (now.nge[0x14] << 8) | now.nge[0x15]);
        assert.strictEqual(sum(now.npp, 0, 0x80000), sum(before.npp, 0, 0x80000));
        if (mix % 32 === 1) {
          assert.throws(() => M.modExtra(Object.assign({}, src, r.chips), sel, V));     // twice
          if (name === 'original' && r.chips[K[0]] && r.chips[G]) {                    // before or after the 3D probe mod
            const a = M.modProbe(Object.assign({}, chips, r.chips), V).chips, b = M.modExtra(Object.assign({}, chips, probe), sel, V).chips;
            for (const id of Object.keys(b)) assert.ok(Buffer.from(a[id]).equals(Buffer.from(b[id])), id);
          }
        }
      }
      console.log(V, 'additional mods on', name + ':', (1 << EXTRA.length) - 1, 'selections');
    }
    assert.throws(() => M.modExtra({}, ['saver'], V));
  }
  if (process.env.D11_TAP) {
    const tap = M.parseTap(new Uint8Array(fs.readFileSync(process.env.D11_TAP)));
    for (const [key, lists] of [['kdepr_4b092_full', tap.lists]]) {
      const r = M.modKdepr(chips, tap.values, '7.07', lists);
      const got = {};
      for (const id of Object.keys(r.chips)) got[id] = await M.sha256(r.chips[id]);
      console.log(key, JSON.stringify(r.report));
      if (/4B092/.test(process.env.D11_TAP)) {
        assert.deepStrictEqual(got, EXPECT[key]);
        console.log(key, 'matches the emulator-verified build');
      }
      // both orders of parameter mod and probe mod give the same chips
      const a = M.modProbe(Object.assign({}, chips, r.chips)).chips;
      const b = M.modKdepr(Object.assign({}, chips, M.modProbe(chips).chips), tap.values, '7.07', lists).chips;
      for (const id of Object.keys(b)) assert.strictEqual(await M.sha256(a[id]), await M.sha256(b[id]), `order ${id}`);
      console.log('params + probe: order-independent');
      // the two versions are independent: a mod needs only the chips of its version and refuses those of the other
      const chipVersion = (id) => (/^(NPP|NSI|NGE)4_/.test(id) ? '4.274B' : '7.07');
      for (const V of ['7.07', '4.274B']) {
        const own = Object.fromEntries(Object.entries(chips).filter(([id]) => chipVersion(id) === V));
        const build = (v) => [() => M.modKdepr(own, tap.values, v, lists), () => M.modProbe(own, v), () => M.modLive(own, v), () => M.modBaud(own, false, v)];
        for (const f of build(V)) for (const id of Object.keys(f().chips)) assert.strictEqual(chipVersion(id), V);
        for (const f of build(V === '7.07' ? '4.274B' : '7.07')) assert.throws(f);
      }
      console.log('7.07 and 4.274B: no mod touches or accepts chips of the other version');
      // every mix of mods: each chip holds the changes of exactly the mods chosen,
      // i.e. byte by byte the changes of every mod alone (checksums and filler aside)
      const got4 = {};
      for (const V of ['7.07', '4.274B']) {
      const only = {
        params: M.modKdepr(chips, tap.values, V, lists).chips, probe: M.modProbe(chips, V).chips, live: M.modLive(chips, V).chips,
        baud: M.modBaud(chips, false, V).chips,
      };
      const ids = M.MODS.filter((m) => !m.extra).map((m) => m.id);
      assert.deepStrictEqual(ids, Object.keys(only));
      let n = 0;
      for (let mix = 1; mix < 16; mix++) {
        const sel = ids.filter((_, i) => mix >> i & 1), out = {}, src = () => Object.assign({}, chips, out);
        if (sel.includes('params')) Object.assign(out, M.modKdepr(src(), tap.values, V, lists).chips);
        if (sel.includes('probe')) Object.assign(out, M.modProbe(src(), V).chips);
        if (sel.includes('live')) Object.assign(out, M.modLive(src(), V).chips);
        if (sel.includes('baud')) Object.assign(out, M.modBaud(src(), sel.includes('live'), V).chips);
        if (V === '4.274B' && !sel.includes('params')) {
          const h = {};
          for (const id of Object.keys(out)) h[id] = await M.sha256(out[id]);
          got4[sel.join('+')] = h;
        }
        const need = new Set(sel.flatMap((s) => M.MODS.find((m) => m.id === s).chips[V]));
        assert.deepStrictEqual(Object.keys(out).sort(), [...need].sort(), sel.join('+'));
        for (const id of Object.keys(out)) {
          const parts = sel.map((s) => only[s][id]).filter(Boolean);
          let odd = 0;
          for (let i = 0; i < out[id].length; i++) {
            const o = chips[id][i], ch = parts.map((p) => p[i]).filter((v) => v !== o);
            if (ch.length ? !ch.includes(out[id][i]) : out[id][i] !== o) odd++;
          }
          // header checksum (NSI), sum filler (NPP, NGE), hook 0x085A56 passed on by the baud mod
          assert(odd <= (/^NSI/.test(id) ? 5 : 40), `${sel.join('+')} ${id}: ${odd} unexpected bytes`);
        }
        n++;
      }
      console.log(V + ': all', n, 'mixes of mods build and hold the changes of each mod');
      }
      // the same bytes as `python -m d11.v4274_mods` (emulator-verified)
      if (process.env.D11_V4274) assert.deepStrictEqual(got4, JSON.parse(fs.readFileSync(process.env.D11_V4274)));
    }
  }
})().catch((e) => { console.error(e); process.exit(1); });

// both languages carry the same texts and placeholders
{
  const I = require('../i18n.js');
  const { de, en } = I.DICT;
  const ph = (s) => (s.match(/\{\d+\}/g) || []).sort().join();
  assert.deepStrictEqual(Object.keys(en).sort(), Object.keys(de).sort(), 'i18n keys differ');
  for (const k of Object.keys(de)) assert.strictEqual(ph(en[k]), ph(de[k]), `i18n placeholders differ: ${k}`);
  console.log('i18n de/en', Object.keys(de).length, 'texts, keys and placeholders match');
}
