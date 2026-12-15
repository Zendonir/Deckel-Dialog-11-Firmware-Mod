/* Dialog 11 firmware modder: user interface. */
(function () {
  'use strict';
  const M = window.D11Mods, P = window.D11Payloads;
  const $ = (id) => document.getElementById(id);
  const state = { selected: new Set(), chips: {}, tap: null, tapName: '' };

  // ------------------------------------------------------------ step 1: mods
  function renderMods() {
    const box = $('mods');
    box.innerHTML = '';
    for (const m of M.MODS) {
      const el = document.createElement('label');
      el.className = 'mod';
      el.innerHTML = `<input type="checkbox" value="${m.id}"><div><div class="title"></div><div class="text"></div><div class="status"></div></div>`;
      el.querySelector('.title').textContent = m.title;
      el.querySelector('.text').textContent = m.text;
      el.querySelector('.status').textContent = m.status;
      const cb = el.querySelector('input');
      cb.checked = state.selected.has(m.id);
      cb.addEventListener('change', () => {
        if (cb.checked) {
          if (m.exclusive) for (const o of M.MODS) if (o.exclusive === m.exclusive && o.id !== m.id) state.selected.delete(o.id);
          state.selected.add(m.id);
        } else state.selected.delete(m.id);
        renderMods(); update();
      });
      box.appendChild(el);
    }
  }

  // ------------------------------------------------------------ step 2: needs
  function needed() {
    const chips = new Set(); let tap = false;
    for (const id of state.selected) {
      const m = M.MODS.find((x) => x.id === id);
      m.chips.forEach((c) => chips.add(c));
      if (m.needsTap) tap = true;
    }
    return { chips: [...chips], tap };
  }
  function update() {
    const n = needed(), ul = $('needs');
    ul.innerHTML = '';
    if (!state.selected.size) { ul.innerHTML = '<li class="muted">Erst einen Mod auswählen.</li>'; }
    for (const id of n.chips) {
      const k = M.BY_ID[id], li = document.createElement('li');
      li.textContent = `${k.board} Chip ${k.chip} (Sockel ${k.ic}) – Original-EPROM Version 7.07, beliebiger Dateiname`;
      if (state.chips[id]) li.className = 'ok';
      ul.appendChild(li);
    }
    if (n.tap) {
      const li = document.createElement('li');
      li.textContent = 'Maschinenparameter als TAP-Datei (%MPG, KD7-Export)' + (state.tap ? ` – ${state.tapName}, ${Object.keys(state.tap.values).length} Werte` : '');
      if (state.tap) li.className = 'ok';
      ul.appendChild(li);
    }
    const ready = state.selected.size && n.chips.every((c) => state.chips[c]) && (!n.tap || state.tap);
    $('start').disabled = !ready;
  }

  // ------------------------------------------------------------ uploads
  function note(text, bad) {
    const li = document.createElement('li');
    li.textContent = text;
    if (bad) li.className = 'bad';
    $('loaded').appendChild(li);
  }
  async function take(name, data) {
    if (/\.zip$/i.test(name) || (data[0] === 0x50 && data[1] === 0x4b && data[2] === 3 && data[3] === 4)) {
      let n = 0;
      for (const f of await M.unzip(data)) n += await take(f.name, f.data, true) ? 1 : 0;
      note(`${name}: ${n} passende Datei(en) im ZIP gefunden`, n === 0);
      return n > 0;
    }
    const h = await M.sha256(data), k = M.KNOWN[h];
    if (k) {
      state.chips[k.id] = data;
      note(`${name.split('/').pop()}: erkannt als ${k.board} Chip ${k.chip} (${k.ic})`);
      return true;
    }
    if (M.OTHER[h]) {
      if (arguments.length < 3) note(`${name.split('/').pop()}: Original ${M.OTHER[h]} – für die gewählten Mods nicht nötig`);
      return false;
    }
    const head = new TextDecoder('latin1').decode(data.subarray(0, 4096));
    if (/%MPG\d\d/.test(head)) {
      try {
        const t = M.parseTap(data);
        state.tap = t; state.tapName = name.split('/').pop();
        note(`${state.tapName}: TAP mit ${t.blocks} Blöcken, ${Object.keys(t.values).length} Werten` + (t.warnings.length ? ` (Warnung: ${t.warnings.join('; ')})` : ''), t.warnings.length > 0);
        return true;
      } catch (e) { note(`${name}: TAP nicht lesbar – ${e.message}`, true); return false; }
    }
    if (arguments.length < 3) note(`${name.split('/').pop()}: nicht erkannt (keine bekannte Original-Firmware 7.07, keine TAP)`, true);
    return false;
  }
  async function takeFiles(list) {
    for (const f of list) {
      try { await take(f.name, new Uint8Array(await f.arrayBuffer())); }
      catch (e) { note(`${f.name}: ${e.message}`, true); }
    }
    update();
  }
  const drop = $('drop'), input = $('file');
  drop.addEventListener('click', () => input.click());
  drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') input.click(); });
  input.addEventListener('change', () => { const list = Array.from(input.files); input.value = ''; takeFiles(list); });
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); takeFiles(Array.from(e.dataTransfer.files)); });

  // ------------------------------------------------------------ step 3: build
  function log(s) { const l = $('log'); l.hidden = false; l.textContent += s + '\n'; }
  $('start').addEventListener('click', async () => {
    $('log').textContent = ''; $('download').hidden = true; $('start').disabled = true;
    try {
      const out = {}, files = [], lines = [];
      const stamp = new Date().toISOString().slice(0, 10);
      lines.push('Deckel Dialog 11 – gemoddete Firmware', `Erstellt: ${new Date().toLocaleString('de-DE')}`, '',
        'EXPERIMENTELL, nur im Emulator geprüft. Original-EPROMs aufbewahren, Parameter vorher sichern.', '');
      for (const id of [...state.selected].sort()) {
        const m = M.MODS.find((x) => x.id === id);
        log(`▶ ${m.title}`);
        const src = Object.assign({}, state.chips, out);
        let r;
        if (id === 'kdepr') r = M.modKdepr(src, state.tap.values);
        else r = M.modNsi(src, M.b64(P.bin[m.payload]));
        Object.assign(out, r.chips);
        lines.push(`Mod: ${m.title}`);
        if (id === 'kdepr') {
          const k = r.report;
          lines.push(`  Parameterquelle: ${state.tapName}`, `  ${k.changed} Werte übernommen, ${k.same} schon gleich`,
            `  Ohne Platz im ROM (nicht übernommen): ${k.noRoom.map((x) => 'M' + x).join(', ') || '–'}`,
            `  Nicht in der TAP (bleiben 0): ${k.notInTap.map((x) => 'M' + x).join(', ') || '–'}`,
            '  NPP-ROM-Prüfsumme unverändert (Ausgleich im Füllbereich).',
            '  Verhalten: CMOS leer -> Steuerung nimmt diese Werte; CMOS mit Daten -> keine Änderung.');
          log(`  ${k.changed} Werte übernommen, Prüfsumme ausgeglichen (${k.fillerBytes} Füllbytes)`);
        } else {
          lines.push(`  Nutzlast ${r.report.payloadBytes} Byte, NSI-Prüfsumme neu ${r.report.checksum}`, `  Quelle: ${P.source}`);
          log(`  Nutzlast eingesetzt, Prüfsumme ${r.report.checksum}`);
          for (const [n, txt] of Object.entries(P.client)) if (!files.some((f) => f.name === n)) files.push({ name: n, data: new TextEncoder().encode(txt) });
        }
        lines.push('');
      }
      lines.push('Zu tauschende EPROMs (alle anderen bleiben original):');
      for (const id of Object.keys(out).sort()) {
        const k = M.BY_ID[id], fn = `${k.board}_Chip_${k.chip}_${k.ic}.BIN`;
        files.unshift({ name: fn, data: out[id] });
        lines.push(`  ${fn}  ->  Sockel ${k.ic} (Chip ${k.chip}) auf ${k.board}`, `    SHA-256 neu:      ${await M.sha256(out[id])}`, `    SHA-256 original: ${k.sha256}`);
        log(`  ${fn}`);
      }
      files.push({ name: 'LIESMICH.txt', data: new TextEncoder().encode(lines.join('\r\n') + '\r\n') });
      const zip = M.zipStore(files);
      const a = $('download');
      a.href = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
      a.download = `Dialog11_Mod_${stamp}.zip`;
      a.textContent = `Paket herunterladen (${a.download}, ${(zip.length / 1024).toFixed(0)} KiB)`;
      a.hidden = false;
      log('✓ Fertig.');
    } catch (e) {
      log('✗ Fehler: ' + e.message);
    } finally { update(); }
  });

  renderMods(); update();
})();
