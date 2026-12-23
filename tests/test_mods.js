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
  // live link V0.14, same as emulator/d11/nsi_livelink.py (emulator-verified)
  nsi_live: { NSI_A: '01e096af23b77290d1dfd1f01b45b956d2978a0fa3376bcfea578d8781726ed6', NSI_B: '19dc5403ed552080887078d7de9bf14dfb8e561f36d613b854fbcc0f1b088409' },
  // live link + baud rate extension V0.1, same as emulator/d11/nsi_baud.py
  nsi_baud: { NSI_A: '07ae39776fa4edfbc1c150641d8f0d1df271983001ce317e72867027abbed3a9', NSI_B: '9ad83311e80d54a0d6e3c0ac46297b430774a7cc53cd438d2affab0ce48c34fe' },
  nsi_v04: { NSI_A: '6e7a3b92eb0e8bf1b0e6c1663a496d17ed7a276e0dcac67cfe6621f5349fa1e3', NSI_B: '5a9e1a99431553f9a2e9543c3eae67f0ecff5224cdae991643a87cdce34ddc7d' },
  nsi_v05: { NSI_A: '66ed72afa2cb21834a16207689a4dd237bf47f51a01c0ad88416a18cc7db6502', NSI_B: '6832abfeba352eb2750a55ba0f1380fc2d6e9e2051e987c848300d99b975d8e5' },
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
    NPP_L: 'da37667efb17e0b14624ef2f8d8eac4fcf705a82900d99e893e5b8345945c68a',
    NPP_I: '9b4a0666363dac807545ce9db9501962ca69d3469e59e387d7f0112a191a7668',
    NPP_K: '822621de4934119af249eddf2556c29f1140b38d2eb2b31070a33c62205ec8a1',
    NPP_M: 'e174dd9e671d03e5bfb0d491670b8be626de5dae2570a76ac5762e4be3f9072a',
    NGE_G: '2bf8b02629050925c1847bfe808f0901d5982402b50f9c74ab834ac530ae2251',
    NGE_H: 'c4f455e08a0f4d79c5a443ab093f9e9a6c944093eb923850ef941532c1c51786',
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
  for (const k of ['nsi_v04', 'nsi_v05', 'nsi_live', 'nsi_baud']) assert.strictEqual(await M.sha256(M.b64(P.bin[k])), P.sha256[k]);
  const img = new Uint8Array(0x20000); img[0] = 1; img[0x1ffff] = 2;
  const x = M.expandImage(img, '27C040');
  assert.strictEqual(x.copies, 4);
  assert.strictEqual(x.data.length, 0x80000);
  for (const o of [0, 0x20000, 0x40000, 0x60000]) { assert.strictEqual(x.data[o], 1); assert.strictEqual(x.data[o + 0x1ffff], 2); }
  assert.throws(() => M.expandImage(img, '27C512'));
  assert.deepStrictEqual(M.epromChoices(0x20000).map((e) => e.id), ['27C010', '27C020', '27C040']);
  assert.deepStrictEqual(M.epromChoices(0x10000).map((e) => e.id), ['27C512', '27C010', '27C020', '27C040']);
  console.log('firmware-free checks OK');

  if (!process.env.D11_ZIP) { console.log('D11_ZIP not set: firmware checks skipped'); return; }
  const chips = {};
  for (const f of await M.unzip(new Uint8Array(fs.readFileSync(process.env.D11_ZIP)))) {
    const k = M.KNOWN[await M.sha256(f.data)];
    if (k && !chips[k.id]) chips[k.id] = f.data;
  }
  assert.strictEqual(Object.keys(chips).length, 14, 'not all known chips found');
  for (const k of ['nsi_v04', 'nsi_v05']) {
    const r = M.modNsi(chips, M.b64(P.bin[k]));
    for (const id of ['NSI_A', 'NSI_B']) assert.strictEqual(await M.sha256(r.chips[id]), EXPECT[k][id], `${k} ${id}`);
    console.log(k, 'matches the verified package', r.report);
  }
  {
    const r = M.modLive(chips, M.b64(P.bin.nsi_live));
    for (const id of ['NSI_A', 'NSI_B']) assert.strictEqual(await M.sha256(r.chips[id]), EXPECT.nsi_live[id], `live ${id}`);
    assert.throws(() => M.modLive(Object.assign({}, chips, r.chips), M.b64(P.bin.nsi_live)));
    assert.throws(() => M.modNsi(Object.assign({}, chips, r.chips), M.b64(P.bin.nsi_v05)));
    console.log('live link matches the machine test package', r.report);
    const x = M.modBaud(r.chips, M.b64(P.bin.nsi_baud));
    for (const id of ['NSI_A', 'NSI_B']) assert.strictEqual(await M.sha256(x.chips[id]), EXPECT.nsi_baud[id], `baud ${id}`);
    assert.throws(() => M.modBaud(chips, M.b64(P.bin.nsi_baud)));          // needs the live link
    assert.throws(() => M.modBaud(x.chips, M.b64(P.bin.nsi_baud)));
    console.log('baud rate extension matches the emulator package', x.report);
    // same table as `python -m d11.nge_messages` (hash only, the texts stay with the firmware)
    const m = M.messageTable(chips);
    assert.strictEqual(m.count, 2548);
    assert.strictEqual(await M.sha256(new TextEncoder().encode(m.text)), 'ab937c277eec66603a4865a9d9b686adc7d52e3f2226fcfceecf5837c297cf73');
    assert.throws(() => M.messageTable({ NGE_P: chips.NGE_P }));
    assert.throws(() => M.messageTable({ NGE_P: chips.NGE_Q, NGE_Q: chips.NGE_P }));
    console.log('message table', m.count, 'texts');
  }
  {
    const r = M.modProbe(chips), got = {};
    for (const id of Object.keys(r.chips)) got[id] = await M.sha256(r.chips[id]);
    assert.deepStrictEqual(got, EXPECT.probe);
    assert.throws(() => M.modProbe(Object.assign({}, chips, r.chips)));
    console.log('probe matches the Python build', r.report);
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
