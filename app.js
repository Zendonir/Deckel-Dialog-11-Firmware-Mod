/* Dialog 11 firmware modder: user interface. */
(function () {
  'use strict';
  const M = window.D11Mods, P = window.D11Payloads;
  const $ = (id) => document.getElementById(id);
  const state = { selected: new Set(), level: { nsi: 'nsi_v05' }, chips: {}, params: null, paramsName: '', paramsError: '', seenOther: [] };
  const modById = (id) => M.MODS.find((m) => m.id === id);
  const short = (n) => n.split('/').pop();

  // ------------------------------------------------------------ version for the parameter mod
  function paramsVersion() {
    if (state.params && state.params.version) return state.params.version;
    return M.kdeprVersion(state.chips);
  }
  function neededChips() {
    const out = [];
    for (const id of state.selected) {
      const m = modById(id);
      const v = id === 'params' ? paramsVersion() : '7.07';
      if (v && m.chips[v]) out.push({ mod: m, version: v, ids: m.chips[v] });
      else out.push({ mod: m, version: null, choices: m.chips });
    }
    return out;
  }

  // ------------------------------------------------------------ step 1: mods
  function renderMods() {
    const box = $('mods');
    box.innerHTML = '';
    for (const m of M.MODS) {
      const on = state.selected.has(m.id);
      const card = document.createElement('div');
      card.className = 'mod' + (on ? ' on' : '');
      card.innerHTML = '<label class="head"><input type="checkbox"><div><div class="title"></div><div class="text"></div><div class="status"></div></div></label><div class="extra"></div>';
      card.querySelector('.title').textContent = m.title;
      card.querySelector('.text').textContent = m.text;
      card.querySelector('.status').textContent = m.status;
      const cb = card.querySelector('input');
      cb.checked = on;
      cb.addEventListener('change', () => { cb.checked ? state.selected.add(m.id) : state.selected.delete(m.id); renderMods(); update(); });
      const extra = card.querySelector('.extra');
      if (on && m.levels) {
        for (const l of m.levels) {
          const r = document.createElement('label');
          r.className = 'level';
          r.innerHTML = `<input type="radio" name="lvl-${m.id}"> <span></span>`;
          r.querySelector('span').textContent = l.label;
          const ri = r.querySelector('input');
          ri.checked = state.level[m.id] === l.id;
          ri.addEventListener('change', () => { state.level[m.id] = l.id; });
          extra.appendChild(r);
        }
      }
      if (on && m.needsParams) extra.appendChild(paramsBox());
      box.appendChild(card);
    }
  }
  function paramsBox() {
    const d = document.createElement('div');
    d.className = 'params';
    d.innerHTML = '<div class="drop small" tabindex="0"><strong>Parameterdatei hochladen</strong>' +
      '<span class="muted">TAP, PAR oder andere Textliste mit M-Nummern – das Format wird am Inhalt erkannt</span>' +
      '<input type="file" hidden></div><div class="pstatus"></div>';
    const drop = d.querySelector('.drop'), inp = d.querySelector('input'), st = d.querySelector('.pstatus');
    if (state.params) {
      const p = state.params;
      st.className = 'pstatus ok';
      st.textContent = `✓ ${state.paramsName}: ${p.format}, ${Object.keys(p.values).length} Parameter` +
        (p.version ? `, Firmware-Stand ${p.version}` : ', Firmware-Stand nicht angegeben') + (p.ident ? ` – ${p.ident}` : '') +
        (p.warnings.length ? ` (Hinweis: ${p.warnings.join('; ')})` : '');
    } else if (state.paramsError) {
      st.className = 'pstatus bad';
      st.textContent = state.paramsError;
    }
    const takeParam = async (f) => {
      if (!f) return;
      try {
        state.params = M.parseParams(new Uint8Array(await f.arrayBuffer()));
        state.paramsName = f.name; state.paramsError = '';
      } catch (e) {
        state.params = null;
        state.paramsError = `✗ ${f.name}: keine Parameterdatei (${e.message})`;
      }
      renderMods(); update();
    };
    drop.addEventListener('click', () => inp.click());
    drop.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') inp.click(); });
    inp.addEventListener('change', () => { const f = inp.files[0]; inp.value = ''; takeParam(f); });
    drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
    drop.addEventListener('dragleave', () => drop.classList.remove('over'));
    drop.addEventListener('drop', (e) => { e.preventDefault(); drop.classList.remove('over'); takeParam(e.dataTransfer.files[0]); });
    return d;
  }

  // ------------------------------------------------------------ step 2: firmware
  function update() {
    const ul = $('needs');
    ul.innerHTML = '';
    if (!state.selected.size) ul.innerHTML = '<li class="muted">Erst einen Mod auswählen.</li>';
    let ready = state.selected.size > 0;
    const problems = [];
    for (const n of neededChips()) {
      if (!n.ids) {
        const li = document.createElement('li');
        li.textContent = `${n.mod.title}: ` + Object.entries(n.choices).map(([v, ids]) => `${v}: Chips ${ids.map((i) => M.BY_ID[i].chip).join(', ')}`).join(' – oder – ') +
          ' (der Stand ergibt sich aus Parameterdatei oder Firmware)';
        ul.appendChild(li);
        ready = false;
        continue;
      }
      for (const id of n.ids) {
        const k = M.BY_ID[id], li = document.createElement('li');
        li.textContent = `${k.board} Chip ${k.chip}` + (k.ic !== k.chip ? ` (Sockel ${k.ic})` : '') + ` – für ${n.mod.title}`;
        if (state.chips[id]) li.className = 'ok'; else ready = false;
        ul.appendChild(li);
      }
    }
    if (state.selected.has('params')) {
      if (!state.params) { ready = false; problems.push('Parameterdatei fehlt (Feld beim Mod „Parameter-Hardcoding“).'); }
      const pv = state.params && state.params.version, cv = M.kdeprVersion(state.chips);
      if (pv && cv && pv !== cv && !M.KDEPR_BANKS[pv].chips.every((i) => state.chips[i]))
        problems.push(`Parameterdatei ist für ${pv}, hochgeladen ist NPP-Firmware ${cv}.`);
    }
    if (state.selected.has('nsi') && state.seenOther.some((s) => /^NSI 4\.274B/.test(s)) && !(state.chips.NSI_A && state.chips.NSI_B))
      problems.push('Den NSI-Link gibt es nur für NSI 7.07. Für die NSI 4.274B ist er noch nicht portiert.');
    for (const p of problems) { const li = document.createElement('li'); li.className = 'bad'; li.textContent = p; ul.appendChild(li); }
    $('start').disabled = !ready;
  }

  function note(text, bad) {
    const li = document.createElement('li');
    li.textContent = text;
    if (bad) li.className = 'bad';
    $('loaded').appendChild(li);
  }
  async function take(name, data, inZip) {
    if (data.length > 3 && data[0] === 0x50 && data[1] === 0x4b && data[2] === 3 && data[3] === 4) {
      let n = 0;
      for (const f of await M.unzip(data)) n += (await take(f.name, f.data, true)) ? 1 : 0;
      note(`${short(name)}: ZIP, ${n} passende EPROM-Abbilder gefunden`, n === 0);
      return n > 0;
    }
    const h = await M.sha256(data), k = M.KNOWN[h];
    if (k) {
      if (!state.chips[k.id]) note(`${short(name)}: erkannt als ${k.board} Chip ${k.chip}`);
      state.chips[k.id] = data;
      return true;
    }
    if (M.OTHER[h]) {
      if (!state.seenOther.includes(M.OTHER[h])) state.seenOther.push(M.OTHER[h]);
      if (!inZip) note(`${short(name)}: Original ${M.OTHER[h]} – für die gewählten Mods nicht nötig`);
      return false;
    }
    if (!inZip) {
      let hint = '';
      try { M.parseParams(data); hint = ' – das ist eine Parameterdatei: bitte beim Mod „Parameter-Hardcoding“ hochladen'; } catch (e) { /* not a parameter file */ }
      note(`${short(name)}: keine bekannte Original-Firmware (7.07 / 4.274B)${hint}`, true);
    }
    return false;
  }
  async function takeFiles(list) {
    for (const f of list) {
      try { await take(f.name, new Uint8Array(await f.arrayBuffer()), false); }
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
      lines.push('Deckel Dialog 11 – gemoddete Firmware', `Erstellt: ${new Date().toLocaleString('de-DE')}`, '',
        'EXPERIMENTELL. Original-EPROMs aufbewahren, Parameter vorher sichern.', '');
      if (state.selected.has('params')) {
        const v = paramsVersion(), m = modById('params');
        log(`▶ ${m.title} (Firmware ${v})`);
        const r = M.modKdepr(state.chips, state.params.values, v), k = r.report;
        Object.assign(out, r.chips);
        lines.push(`Mod: ${m.title} – Firmware-Stand ${v}`,
          `  Parameterquelle: ${state.paramsName} (${state.params.format}${state.params.ident ? ', ' + state.params.ident : ''})`,
          `  ${k.changed} Werte übernommen, ${k.same} schon gleich`,
          `  Ohne Platz im ROM (nicht übernommen): ${k.noRoom.map((x) => 'M' + x).join(', ') || '–'}`,
          `  Nicht in der Parameterdatei (bleiben 0): ${k.notInTap.map((x) => 'M' + x).join(', ') || '–'}`,
          '  NPP-ROM-Prüfsumme unverändert (Ausgleich im ungenutzten Füllbereich).',
          '  Verhalten: CMOS leer -> Steuerung nimmt diese Werte; CMOS mit Daten -> keine Änderung.',
          v === '4.274B' ? '  Stand 4.274B: Aufbau und ROM-Summen geprüft, nicht im Emulator gelaufen.' : '  Stand 7.07: im Emulator geprüft.', '');
        log(`  ${k.changed} Werte übernommen, Prüfsumme ausgeglichen`);
      }
      if (state.selected.has('nsi')) {
        const m = modById('nsi'), lvl = m.levels.find((l) => l.id === state.level.nsi);
        log(`▶ ${m.title}, ${lvl.label}`);
        const r = M.modNsi(state.chips, M.b64(P.bin[lvl.id]));
        Object.assign(out, r.chips);
        lines.push(`Mod: ${m.title} – ${lvl.label}`, `  Nutzlast ${r.report.payloadBytes} Byte, NSI-Prüfsumme neu ${r.report.checksum}, Quelle ${P.source}`,
          '  PC-Client im Ordner pc/ (Python 3, pyserial).', '');
        for (const [n, txt] of Object.entries(P.client)) files.push({ name: n, data: new TextEncoder().encode(txt) });
        log(`  Nutzlast eingesetzt, Prüfsumme ${r.report.checksum}`);
      }
      lines.push('Zu tauschende EPROMs (alle anderen bleiben original):');
      for (const id of Object.keys(out).sort().reverse()) {
        const k = M.BY_ID[id], fn = `${k.board.replace(/ /g, '_')}_Chip_${k.chip}${k.ic !== k.chip ? '_' + k.ic : ''}.BIN`;
        files.unshift({ name: fn, data: out[id] });
        lines.push(`  ${fn}  ->  ${k.board}, Chip ${k.chip}${k.ic !== k.chip ? ', Sockel ' + k.ic : ''}`,
          `    SHA-256 neu:      ${await M.sha256(out[id])}`, `    SHA-256 original: ${k.sha256}`);
        log(`  ${fn}`);
      }
      files.push({ name: 'LIESMICH.txt', data: new TextEncoder().encode(lines.join('\r\n') + '\r\n') });
      const zip = M.zipStore(files), a = $('download');
      a.href = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
      a.download = `Dialog11_Mod_${new Date().toISOString().slice(0, 10)}.zip`;
      a.textContent = `Paket herunterladen (${a.download}, ${(zip.length / 1024).toFixed(0)} KiB)`;
      a.hidden = false;
      log('✓ Fertig.');
    } catch (e) {
      log('✗ Fehler: ' + e.message);
    } finally { update(); }
  });

  renderMods(); update();
})();
