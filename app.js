/* Dialog 11 firmware modder: user interface. */
(function () {
  'use strict';
  const M = window.D11Mods, P = window.D11Payloads, I = window.D11I18n, t = I.t;
  const $ = (id) => document.getElementById(id);
  const state = { selected: new Set(), target: 'auto', eprom: {}, chips: {}, params: null, paramsName: '', paramsBytes: null, paramsError: '', seenOther: [], notes: [], dl: null, shotsOpen: {} };
  const modById = (id) => M.MODS.find((m) => m.id === id);
  const short = (n) => n.split('/').pop();

  // ------------------------------------------------------------ firmware version
  // Every mod exists for both versions; the page takes the one of the uploaded
  // chips. Only if chips of both are there the user is asked (`targetBox`).
  function firmwareVersion() {
    const seen = new Set();
    for (const id of Object.keys(state.chips)) {
      seen.add(/^(NPP|NSI|NGE)4_/.test(id) ? '4.274B' : '7.07');
    }
    for (const s of state.seenOther) {
      seen.add(/ 4\.274B/.test(s) ? '4.274B' : '7.07');
    }
    return seen.size === 1 ? [...seen][0] : null;
  }
  function targetVersion() {
    if (state.target !== 'auto') return state.target;
    return firmwareVersion() || (state.selected.has('params') && state.params && state.params.version) || null;
  }
  function neededChips() {
    const out = [];
    for (const id of state.selected) {
      const m = modById(id);
      const v = targetVersion();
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
      if (m.extra && !box.querySelector('h3')) {
        const h = document.createElement('h3'), p = document.createElement('p');
        h.textContent = t('mods.more'); p.className = 'hint'; p.textContent = t('mods.moreHint') + (m.chips['4.274B'] ? '' : ' ' + t('mods.moreVersion'));
        box.append(h, p);
      }
      const card = document.createElement('div');
      card.className = 'mod' + (on ? ' on' : '');
      card.innerHTML = '<label class="head"><input type="checkbox"><div><div class="title"></div><div class="text"></div><div class="status"></div></div></label><div class="extra"></div>';
      card.querySelector('.title').textContent = m.title;
      card.querySelector('.text').textContent = m.text;
      card.querySelector('.status').textContent = m.status + ' · ';
      const more = document.createElement('a');
      more.href = `https://github.com/Zendonir/Deckel-Dialog-11-Firmware-Mod/blob/main/${I.lang === 'de' ? 'README.de.md' : 'README.md'}#${t('mod.' + m.id + '.anchor')}`;
      more.target = '_blank'; more.rel = 'noopener';
      more.textContent = t('mod.details');
      card.querySelector('.status').append(more);
      const cb = card.querySelector('input');
      cb.checked = on;
      cb.addEventListener('change', () => {
        if (cb.checked) state.selected.add(m.id); else state.selected.delete(m.id);
        renderMods(); update();
      });
      const extra = card.querySelector('.extra');
      if (on && m.needsParams) { extra.appendChild(paramsBox()); }
      if (m.download) card.appendChild(downloadBox(m.download, on));
      if (m.shots) card.appendChild(shotsBox(m));
      box.appendChild(card);
    }
  }
  // screenshots of what the mod shows (emulator), captions per language
  function downloadBox(x, on) {
    const d = document.createElement('div');
    d.className = 'pcprog';
    const note = (key) => {
      const p = document.createElement('p');
      p.className = 'muted';
      p.textContent = t(key);
      return p;
    };
    const row = document.createElement('div'), sums = document.createElement('details'), head = document.createElement('summary');
    row.className = 'files';
    head.textContent = t('live.sums');
    sums.append(head);
    for (const f of x.files) {
      const a = document.createElement('a');
      a.href = f.href; a.setAttribute('download', '');
      a.textContent = t(f.key);
      const h = document.createElement('code');
      h.textContent = f.href.split('/').pop() + ': ' + f.sha256;
      row.append(a); sums.append(h);
    }
    d.append(row, note(x.hint), sums);
    if (x.messages && on) d.append(messagesBox());
    return d;
  }
  function missingTexts() {
    const ids = M.SETS[targetVersion() || '7.07'].texts, k = ids.map((id) => M.BY_ID[id]);
    return k.filter((x) => !state.chips[x.id]).map((x) => (x.ic === x.chip ? x.board + ' ' + x.chip : x.ic + x.chip));
  }
  // messages.tsv for D11 Link from the user's own NGE chips P and Q
  function messagesBox() {
    const d = document.createElement('div');
    d.className = 'msgs';
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = t('live.messages');
    b.disabled = !M.textChips(state.chips);
    const p = document.createElement('p');
    p.className = 'muted';
    p.textContent = t('live.messagesHint');
    const s = document.createElement('p');
    s.className = 'pstatus' + (b.disabled ? '' : ' ok');
    s.textContent = b.disabled ? t('live.messagesMissing', missingTexts().join(', ')) : t('live.messagesReady');
    b.addEventListener('click', () => {
      try {
        const r = M.messageTable(state.chips), a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([r.text], { type: 'text/tab-separated-values' }));
        a.download = 'messages.tsv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 10000);
        s.className = 'pstatus ok'; s.textContent = t('live.messagesDone', r.count);
      } catch (e) { s.className = 'pstatus bad'; s.textContent = e.message; }
    });
    d.append(b, p, s);
    return d;
  }
  function shotsBox(m) {
    const d = document.createElement('details');
    d.className = 'shots';
    d.open = !!state.shotsOpen[m.id];
    d.addEventListener('toggle', () => { state.shotsOpen[m.id] = d.open; });
    const s = document.createElement('summary');
    s.textContent = t(m.shotsTitle || 'shots.title');
    d.appendChild(s);
    const p = document.createElement('p');
    p.className = 'hint';
    p.textContent = t(m.shotsHint || 'shots.hint');
    d.appendChild(p);
    const grid = document.createElement('div');
    grid.className = 'grid' + (m.photo ? ' photo' : '');
    for (const x of m.shots) {
      const fig = document.createElement('figure');
      const a = document.createElement('a');
      a.href = x.src; a.target = '_blank'; a.rel = 'noopener';
      const img = document.createElement('img');
      img.src = x.src; img.loading = 'lazy'; img.width = 640; img.height = 400;
      img.alt = t(x.key);
      a.appendChild(img);
      const c = document.createElement('figcaption');
      c.textContent = t(x.key);
      fig.append(a, c);
      grid.appendChild(fig);
    }
    d.appendChild(grid);
    return d;
  }
  function paramsBox() {
    const d = document.createElement('div');
    d.className = 'params';
    d.innerHTML = '<div class="drop small" tabindex="0"><strong></strong><span class="muted"></span>' +
      '<input type="file" hidden></div><div class="pstatus"></div>';
    d.querySelector('strong').textContent = t('params.upload');
    d.querySelector('.muted').textContent = t('params.uploadHint');
    const drop = d.querySelector('.drop'), inp = d.querySelector('input'), st = d.querySelector('.pstatus');
    if (state.params) {
      const p = state.params;
      st.className = 'pstatus ok';
      st.textContent = t('params.ok', state.paramsName, p.format, Object.keys(p.values).length) +
        (p.version ? t('params.version', p.version) : t('params.noVersion')) + (p.ident ? ` – ${p.ident}` : '');
      if (p.warnings.length) {
        const w = document.createElement('div');
        w.className = 'pstatus bad';
        w.textContent = t('params.note', p.warnings.join('; '));
        st.appendChild(w);
      }
    } else if (state.paramsError) {
      st.className = 'pstatus bad';
      st.textContent = state.paramsError;
    }
    const takeParam = async (f) => {
      if (!f) return;
      state.paramsName = f.name;
      state.paramsBytes = new Uint8Array(await f.arrayBuffer());
      state.paramsRev = (state.paramsRev || 0) + 1;
      readParams();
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

  function targetBox() {
    const d = document.createElement('div');
    d.className = 'target';
    const head = document.createElement('div');
    head.className = 'muted';
    head.textContent = t('target.head');
    d.appendChild(head);
    const v = targetVersion();
    for (const [id, label] of [['auto', t('target.auto', v || t('target.unknown'))], ['7.07', '7.07'], ['4.274B', '4.274B']]) {
      const r = document.createElement('label');
      r.className = 'level';
      r.innerHTML = '<input type="radio" name="target"> <span></span>';
      r.querySelector('span').textContent = label;
      const ri = r.querySelector('input');
      ri.checked = state.target === id;
      ri.addEventListener('change', () => { state.target = id; update(); });
      d.appendChild(r);
    }
    return d;
  }

  // parsed again on a language switch, so format, notes and errors follow it
  function readParams() {
    if (!state.paramsBytes) return;
    try { state.params = M.parseParams(state.paramsBytes); state.paramsError = ''; }
    catch (e) { state.params = null; state.paramsError = t('params.bad', state.paramsName, e.message); }
  }

  // ------------------------------------------------------------ step 2: firmware
  // What the package depends on; another choice afterwards takes the old download away.
  const choice = () => JSON.stringify([[...state.selected].sort(), targetVersion(), state.selected.has('params') && state.paramsRev, state.eprom]);
  function dropOld() { if (state.dl && state.dl.choice !== choice()) { state.dl = null; $('download').hidden = true; $('log').hidden = true; } }
  function update() {
    dropOld();
    const ul = $('needs');
    ul.innerHTML = '';
    if (!state.selected.size) { const li = document.createElement('li'); li.className = 'muted'; li.textContent = t('needs.none'); ul.appendChild(li); }
    let ready = state.selected.size > 0;
    const problems = [];
    // Automatic: no chip list up front. The user uploads all original EPROMs,
    // the page takes the ones it needs and names only what is still missing.
    const auto = state.target === 'auto' && state.selected.size > 0;
    const anyFirmware = Object.keys(state.chips).length > 0 || state.seenOther.length > 0;
    const missing = [];
    let open = false;
    for (const n of neededChips()) {
      if (!n.ids) {
        ready = false;
        if (targetVersion()) { problems.push(t('needs.notYet', n.mod.title, targetVersion())); continue; }
        open = true;
        if (auto) continue;
        const li = document.createElement('li');
        li.textContent = t('needs.choice', n.mod.title,
          Object.entries(n.choices).map(([v, ids]) => t('needs.choiceItem', v, ids.map((i) => M.BY_ID[i].chip).join(', '))).join(t('needs.or')));
        ul.appendChild(li);
        continue;
      }
      for (const id of n.ids) {
        const k = M.BY_ID[id], text = t('needs.chip', k.board, k.chip, k.ic !== k.chip ? t('needs.socket', k.ic) : '', n.mod.title);
        if (!state.chips[id]) { ready = false; missing.push(text); }
        if (auto) continue;
        const li = document.createElement('li');
        li.textContent = text;
        if (state.chips[id]) li.className = 'ok';
        ul.appendChild(li);
      }
    }
    if (auto) {
      const li = document.createElement('li');
      if (!anyFirmware) { li.textContent = t('needs.auto'); }
      else if (open) { li.className = 'bad'; li.textContent = t('needs.autoUnknown'); }
      else if (missing.length) { li.className = 'bad'; li.textContent = t('needs.autoMissing', missing.join('; ')); }
      else { li.className = 'ok'; li.textContent = t('needs.autoOk'); }
      ul.appendChild(li);
    }
    if (state.selected.has('params')) {
      if (!state.params) { ready = false; problems.push(t('needs.noParams')); }
      const pv = state.params && state.params.version, tv = targetVersion();
      if (pv && tv && pv !== tv) {
        const li = document.createElement('li');
        li.textContent = t('needs.otherVersion', pv, tv);
        ul.appendChild(li);
      }
    }
    for (const p of problems) { const li = document.createElement('li'); li.className = 'bad'; li.textContent = p; ul.appendChild(li); }
    // only when the chips do not say it themselves
    const tbox = $('target');
    tbox.innerHTML = '';
    if (state.selected.size && (state.target !== 'auto' || (anyFirmware && !firmwareVersion()))) tbox.appendChild(targetBox());
    $('start').disabled = !ready;
    renderEproms();
  }

  // notes are kept as text builders and drawn again on a language switch
  function note(text, bad) { state.notes.push({ text, bad }); renderNotes(); }
  function renderNotes() {
    const ul = $('loaded');
    ul.innerHTML = '';
    for (const n of state.notes) {
      const li = document.createElement('li');
      li.textContent = n.text();
      if (n.bad) li.className = 'bad';
      ul.appendChild(li);
    }
  }
  async function take(name, data, inZip) {
    if (data.length > 3 && data[0] === 0x50 && data[1] === 0x4b && data[2] === 3 && data[3] === 4) {
      let n = 0;
      for (const f of await M.unzip(data)) n += (await take(f.name, f.data, true)) ? 1 : 0;
      note(() => t('loaded.zip', short(name), n), n === 0);
      return n > 0;
    }
    const h = await M.sha256(data), k = M.KNOWN[h];
    if (k) {
      if (!state.chips[k.id]) note(() => t('loaded.known', short(name), k.board, k.chip));
      state.chips[k.id] = data;
      renderMods();
      return true;
    }
    if (M.OTHER[h]) {
      if (!state.seenOther.includes(M.OTHER[h])) { state.seenOther.push(M.OTHER[h]); renderMods(); }
      if (!inZip) note(() => t('loaded.other', short(name), M.OTHER[h]));
      return false;
    }
    if (!inZip) {
      let isParams = false;
      try { M.parseParams(data); isParams = true; } catch (e) { /* not a parameter file */ }
      note(() => t('loaded.unknown', short(name), isParams ? t('loaded.isParams') : ''), true);
    }
    return false;
  }
  async function takeFiles(list) {
    for (const f of list) {
      try { await take(f.name, new Uint8Array(await f.arrayBuffer()), false); }
      catch (e) { const msg = e.message; note(() => `${f.name}: ${msg}`, true); }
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

  // ------------------------------------------------------------ step 3: target EPROM (optional)
  // One choice per image size: NPP chips 128 KiB (27C010), NSI chips 64 KiB (27C512).
  function epromGroups() {
    const g = [];
    if (state.selected.has('params') || state.selected.has('probe') || state.selected.has('baud')) g.push({ size: 0x20000, name: 'NPP' });
    const small = [];
    if (state.selected.has('live') || state.selected.has('baud')) small.push('NSI');
    if (state.selected.has('probe')) small.push('NGE');
    if (small.length) g.push({ size: 0x10000, name: small.join('/') });
    return g;
  }
  function renderEproms() {
    const box = $('eproms');
    box.innerHTML = '';
    const groups = epromGroups();
    if (!groups.length) return;
    const head = document.createElement('div');
    head.className = 'muted';
    head.textContent = t('eprom.head');
    box.appendChild(head);
    for (const gr of groups) {
      const orig = M.EPROMS.find((e) => e.id === M.ORIGINAL_EPROM[gr.size]);
      const row = document.createElement('label');
      row.className = 'level';
      row.innerHTML = '<span></span> <select></select>';
      row.querySelector('span').textContent = t('eprom.group', gr.name, orig.label);
      const sel = row.querySelector('select');
      for (const e of M.epromChoices(gr.size)) {
        const o = document.createElement('option');
        o.value = e.id === orig.id ? '' : e.id;
        o.textContent = e.id === orig.id ? t('eprom.original', e.label)
          : t('eprom.bigger', e.label, e.size / gr.size);
        sel.appendChild(o);
      }
      sel.value = state.eprom[gr.size] || '';
      sel.addEventListener('change', () => { state.eprom[gr.size] = sel.value; dropOld(); renderEproms(); });
      box.appendChild(row);
      const e = M.EPROMS.find((x) => x.id === state.eprom[gr.size]);
      if (e) {
        const n = document.createElement('div');
        n.className = 'hint';
        n.textContent = t('eprom.note', e.size / gr.size) + (e.pins !== orig.pins ? ' ' + t('eprom.adapter', e.pins, orig.pins) : '');
        box.appendChild(n);
      }
    }
  }

  // ------------------------------------------------------------ step 3: build
  function log(s) { const l = $('log'); l.hidden = false; l.textContent += s + '\n'; }
  $('start').addEventListener('click', async () => {
    $('log').textContent = ''; $('download').hidden = true; state.dl = null; $('start').disabled = true;
    const chosen = choice();
    try {
      const out = {}, files = [], lines = [], version = targetVersion();
      lines.push(t('readme.head'), t('readme.created', new Date().toLocaleString(I.lang === 'de' ? 'de-DE' : 'en-GB')), '',
        t('readme.warn'), '');
      if (state.selected.has('params')) {
        const v = version, m = modById('params');
        log(t('log.params', m.title, v));
        const r = M.modKdepr(state.chips, state.params.values, v, state.params.lists), k = r.report;
        Object.assign(out, r.chips);
        lines.push(t('readme.params', m.title, v),
          t('readme.source', state.paramsName, state.params.format + (state.params.ident ? ', ' + state.params.ident : '')),
          t('readme.counts', k.changed, k.same),
          t('readme.grown', k.grown.map((x) => 'M' + String(x).padStart(5, '0')).join(', ') || '–'),
          t('readme.noRoom', k.noRoom.map((x) => 'M' + x).join(', ') || '–'),
          t('readme.notIn', k.notInTap.map((x) => 'M' + x).join(', ') || '–'),
          t('readme.sum'), t('readme.behaviour'),
          version === '4.274B' ? t('readme.v4274') : t('readme.v707'), '');
        log(t('log.paramsDone', k.changed));
      }
      if (state.selected.has('probe')) {
        const m = modById('probe');
        log(t('log.probe', m.title));
        const r = M.modProbe(Object.assign({}, state.chips, out), version);
        Object.assign(out, r.chips);
        lines.push(t('readme.probe', m.title), t('readme.probeUse'), '');
        log(t('log.probeDone', r.report.codeBytes, r.report.ngeCodeBytes));
      }
      if (state.selected.has('live')) {
        const m = modById('live');
        log(t('log.probe', m.title));
        const r = M.modLive(state.chips, version);
        Object.assign(out, r.chips);
        lines.push(t('readme.probe', m.title), t('readme.nsiInfo', r.report.payloadBytes, r.report.checksum, P.liveSource),
          t('readme.liveUse'), '');
        log(t('log.nsiDone', r.report.checksum));
      }
      if (state.selected.has('baud')) {
        const m = modById('baud');
        log(t('log.probe', m.title));
        const r = M.modBaud(Object.assign({}, state.chips, out), state.selected.has('live'), version);
        Object.assign(out, r.chips);
        lines.push(t('readme.probe', m.title), t('readme.nsiInfo', r.report.payloadBytes, r.report.checksum, P.baudSource), t('readme.baudUse'));
        if (state.selected.has('live')) lines.push(t('readme.baudLive'));
        lines.push('');
        log(t('log.nsiDone', r.report.checksum));
      }
      const more = M.EXTRA.filter((id) => state.selected.has(id));
      if (more.length) {
        for (const id of more) { const m = modById(id); log(t('log.probe', m.title)); lines.push(t('readme.extra', m.title), '  ' + m.text); }
        const r = M.modExtra(Object.assign({}, state.chips, out), more, version);
        Object.assign(out, r.chips);
        lines.push(t('readme.extraUse'), '');
        log(t('log.extraDone', r.report.modules, r.report.bytes));
      }
      lines.push(t('readme.swap'));
      for (const id of Object.keys(out).sort().reverse()) {
        const k = M.BY_ID[id], img = out[id], choice = state.eprom[img.length];
        const x = choice ? M.expandImage(img, choice) : null;
        const fn = `${k.board.replace(/ /g, '_')}_Chip_${k.chip}${k.ic !== k.chip ? '_' + k.ic : ''}${x ? '_' + x.eprom.id : ''}.BIN`;
        files.unshift({ name: fn, data: x ? x.data : img });
        lines.push(t('readme.chip', fn, k.board, k.chip, k.ic !== k.chip ? t('readme.chipSocket', k.ic) : ''),
          t('readme.shaNew', await M.sha256(img)), t('readme.shaOrig', k.sha256));
        if (x) lines.push(t('readme.eprom', x.eprom.label, x.copies), t('readme.shaFile', await M.sha256(x.data)));
        log(`  ${fn}`);
      }
      files.push({ name: t('readme.file'), data: new TextEncoder().encode(lines.join('\r\n') + '\r\n') });
      const zip = M.zipStore(files), a = $('download');
      a.href = URL.createObjectURL(new Blob([zip], { type: 'application/zip' }));
      a.download = `Dialog11_Mod_${new Date().toISOString().slice(0, 10)}.zip`;
      state.dl = { name: a.download, kib: (zip.length / 1024).toFixed(0), choice: chosen };
      a.textContent = t('download.full', state.dl.name, state.dl.kib);
      a.hidden = false;
      log(t('log.done'));
    } catch (e) {
      log(t('log.error', e.message));
    } finally { update(); }
  });

  // ------------------------------------------------------------ language
  function renderStatic() {
    document.documentElement.lang = I.lang;
    document.title = t('page.title');
    for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
    for (const el of document.querySelectorAll('[data-i18n-html]')) el.innerHTML = t(el.dataset.i18nHtml);
    const src = document.createElement('a');
    src.href = 'https://github.com/Zendonir/Deckel-Dialog-11-Firmware-Mod';
    src.textContent = 'Deckel-Dialog-11-Firmware-Mod';
    const parts = t('footer').split('{0}'), f = $('footer');
    f.textContent = '';
    f.append(parts[0], src, parts[1] || '');
    if (state.dl) $('download').textContent = t('download.full', state.dl.name, state.dl.kib);
    for (const b of document.querySelectorAll('.lang button')) b.setAttribute('aria-pressed', String(b.dataset.lang === I.lang));
  }
  for (const b of document.querySelectorAll('.lang button')) b.addEventListener('click', () => I.setLang(b.dataset.lang));
  I.onChange(() => { readParams(); renderStatic(); renderMods(); renderNotes(); update(); });

  renderStatic(); renderMods(); update();
})();
