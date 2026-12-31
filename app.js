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
      const card = document.createElement('div');
      card.className = 'mod' + (on ? ' on' : '');
      card.dataset.mod = m.id;
      card.innerHTML = '<label class="head"><input type="checkbox"><div><div class="title"><span class="name"></span> <span class="mark"></span></div><div class="text"></div><div class="status"></div></div></label><div class="extra"></div>';
      card.querySelector('.name').textContent = m.title;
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
    marks();
  }
  // green: this version of the mod ran on a machine with the chosen firmware; yellow: not yet
  function marks() {
    const v = targetVersion() || '7.07';
    for (const card of $('mods').children) {
      const ok = M.runs(card.dataset.mod, v);
      card.classList.toggle('runs', ok);
      card.classList.toggle('open', !ok);
      card.querySelector('.mark').textContent = t(ok ? 'mark.runs' : 'mark.open', v);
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
    marks();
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
  const modName = (id, brief) => t('name.' + id).split('|')[brief ? 1 : 0];   // on labels and lists
  const modList = (g, brief) => g.mods.map((m) => modName(m.id, brief) + ' ' + m.version).join(', ');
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
    const mark = M.identify(data);
    if (mark) {                             // the EPROM holds the German names
      const local = () => Object.keys(M.NAMES).reduce((x, id) => x.replace(M.NAMES[id] + ' ', modName(id) + ' '), mark);
      note(() => t('loaded.modded', short(name), local())); return false;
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
    const g = [], cards = new Set();
    for (const id of state.selected) for (const ids of Object.values(modById(id).chips)) for (const x of ids) cards.add(x.slice(0, 3));
    if (cards.has('NPP')) g.push({ size: 0x20000, name: 'NPP' });
    const small = ['NSI', 'NGE'].filter((c) => cards.has(c));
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
  // One label per EPROM for a label printer: 12 or 9 mm tape (about 1 mm of each
  // edge is not printed), one page each, as long as the EPROM allows. 9 mm: without socket, sum
  // and date, short names when there are many mods. The same as a table for P-touch Editor.
  const LABEL_MM = { 28: 34, 32: 39 };      // longest label by pins of the EPROM (DIP28, DIP32)
  const today = () => new Date().toLocaleDateString(I.lang === 'de' ? 'de-DE' : 'en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' });
  function labelSheet(labels, mm) {
    const wide = mm === 12;
    return `<!DOCTYPE html><html lang="${I.lang}"><meta charset="utf-8"><title>${t('labels.title')}</title><style>
${Object.values(LABEL_MM).map((x) => `@page l${x}{size:${x}mm ${mm}mm;margin:0}.l${x}{page:l${x};width:${x}mm}`).join('')}body{margin:0;font:1.7mm/1.65mm Arial,sans-serif;color:#000}p{font:4mm/1.4 Arial,sans-serif;margin:5mm;max-width:150mm}
div{box-sizing:border-box;height:${mm}mm;padding:1.1mm 1mm 0 3.5mm;position:relative;overflow:hidden;break-after:page}div:last-child{break-after:auto}
svg{position:absolute;left:.7mm;top:50%;width:2.4mm;height:2.4mm;margin-top:-1.2mm}b{font-size:3.2mm;line-height:3.1mm}.l${LABEL_MM[28]} b{font-size:2.9mm}b.r{float:right}span{display:block}span{letter-spacing:-.02mm}i{font:2mm/3.1mm Arial;margin-left:2mm}
@media print{p{display:none}}@media screen{div{border:.2mm solid #999;margin:0 5mm 2mm;display:inline-block}}</style><p>${t('labels.hint', mm)}</p>
${labels.map((l) => `<div class="l${l.long}"><svg viewBox="0 0 2 2"><circle cx="1" cy="1" r="1"/></svg><b>${l.chip}</b>${wide ? '' : `<i>${l.version}</i>`}<b class="r">${l.id}</b>${wide ? `<span>${[l.version, l.socket, '\u03a3 ' + l.sum, today()].filter(Boolean).join(' · ')}</span>` : ''}<span>${(l.mods.length < (wide ? (l.long === LABEL_MM[28] ? 100 : 999) : 80) ? l.mods : l.short).replace(/ (?=\d)/g, '\u00a0')}</span></div>`).join('\n')}
</html>\n`;
  }
  // The same labels as a file for P-touch Editor (LBX = ZIP with label.xml and
  // prop.xml), one sheet per EPROM. The mods are printed as large as
  // the room allows, with short names when there are many.
  const TAPE = { 9: { width: 25.6, format: 258 }, 12: { width: 33.6, format: 259 } };
  async function labelLbx(labels, mm) {
    const esc = (x) => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const tape = TAPE[mm], pt = (x) => x.toFixed(1).replace('.0', '') + 'pt';
    const font = (size, bold) => `<text:ptFontInfo><text:logFont name="Arial" width="${pt(size * 0.44)}" italic="false" weight="${bold ? 700 : 400}" charSet="0" pitchAndFamily="34"></text:logFont>`
      + `<text:fontExt effect="NOEFFECT" underline="0" strikeout="0" size="${pt(size)}" orgSize="28.8pt" textColor="#000000" textPrintColorNumber="1"></text:fontExt></text:ptFontInfo>`;
    const text = (n, x, y, w, h, align, size, bold, lines) => `<text:text><pt:objectStyle x="${pt(x)}" y="${pt(y)}" width="${pt(w)}" height="${pt(h)}" backColor="#FFFFFF" backPrintColorNumber="0" ropMode="COPYPEN" angle="0" anchor="TOPLEFT" flip="NONE">`
      + '<pt:pen style="NULL" widthX="0.5pt" widthY="0.5pt" color="#000000" printColorNumber="1"></pt:pen><pt:brush style="NULL" color="#000000" printColorNumber="1" id="0"></pt:brush>'
      + `<pt:expanded objectName="Text${n}" objectID="${(0x10000 + n * 0x111).toString(16)}" ID="0" lock="0" templateMergeTarget="LABELLIST" templateMergeType="NONE" templateMergeID="0" allowOutOfBoundsTransfer="false" linkStatus="NONE" linkID="0"></pt:expanded></pt:objectStyle>`
      + font(size, bold) + '<text:textControl control="FREE" clipFrame="false" aspectNormal="false" shrink="false" autoLF="false" avoidImage="false"></text:textControl>'
      + `<text:textAlign horizontalAlignment="${align}" verticalAlignment="CENTER" inLineAlignment="BASELINE"></text:textAlign>`
      + `<text:textStyle vertical="false" nullBlock="false" charSpace="0" lineSpace="0" orgPoint="${pt(size)}" combinedChars="false"></text:textStyle><text:transferSettings editOnPrintFormat="" editOnPrintOrder="0"></text:transferSettings>`
      + `<pt:data>${esc(lines.join('\n'))}</pt:data><text:stringItem charLen="${lines.join('\n').length}">${font(size, bold)}</text:stringItem></text:text>`;
    // the dot at the notch of the EPROM: a symbol of P-touch Editor, on the left in the middle
    const dot = (n) => `<image:clipart><pt:objectStyle x="1.3pt" y="${pt(tape.width / 2 - 4.2)}" width="8.5pt" height="8.5pt" backColor="#FFFFFF" backPrintColorNumber="0" ropMode="COPYPEN" angle="0" anchor="TOPLEFT" flip="NONE">`
      + '<pt:pen style="NULL" widthX="0.5pt" widthY="0.5pt" color="#000000" printColorNumber="1"></pt:pen><pt:brush style="NULL" color="#000000" printColorNumber="1" id="0"></pt:brush>'
      + `<pt:expanded objectName="Symbol${n}" objectID="${(0x10000 + n * 0x111).toString(16)}" ID="0" lock="2" templateMergeTarget="LABELLIST" templateMergeType="NONE" templateMergeID="0" allowOutOfBoundsTransfer="false" linkStatus="NONE" linkID="0"></pt:expanded></pt:objectStyle>`
      + '<image:clipartStyle originalName="FONT,PTC Dingbats3,57435,12" alignInText="NONE"><image:category categoryId="301" categoryName="Formen"></image:category></image:clipartStyle></image:clipart>';
    const pen = document.createElement('canvas').getContext('2d');
    pen.font = '100px Arial, "Liberation Sans", sans-serif';
    const wide = (x, size) => pen.measureText(x).width / 100 * size;
    // rows within the width, a mod is not divided from its version
    const wrap = (parts, size, w) => parts.reduce((r, x) => {
      const last = r[r.length - 1];
      if (last !== undefined && wide(last + '  ' + x, size) <= w) r[r.length - 1] = last + '  ' + x; else r.push(x);
      return r;
    }, []);
    const fit = (parts, w, h, min) => {
      for (let size = 7; size >= min; size -= 0.2) {
        const rows = wrap(parts, size, w);
        if (rows.length * size * 1.16 <= h && rows.every((x) => wide(x, size) <= w)) return { size, rows };
      }
      return null;
    };
    let n = 0;
    const sheets = labels.map((l) => {
      const print = tape.width - 5.6, long = Math.floor(l.long / 25.4 * 720) / 10;
      const x = 9.8, w = long - 5.6 - x, h = print - 9, room = w - 2;
      const mods = fit(l.mods.split(', '), room, h, 4.6) || fit(l.short.split(', '), room, h, 4) || { size: 4, rows: wrap(l.short.split(', '), 4, room) };
      const used = mods.rows.length * mods.size * 1.13;
      const body = text(++n, x, 2.8, 62, 9, 'LEFT', 7.5, true, [`${l.chip} ${l.socket}`.trim() + ` ${l.version}`])
        + text(++n, long - 29.6, 2.8, 24, 9, 'RIGHT', 7.5, true, [l.id])
        + text(++n, x, Math.max(11.8, tape.width - 4.6 - used), w, used, 'LEFT', mods.size, false, mods.rows)
        + dot(++n);
      return `<style:sheet name="${esc(l.chip)}"><style:paper media="0" width="${pt(tape.width)}" height="${pt(long)}" marginLeft="2.8pt" marginTop="5.6pt" marginRight="2.8pt" marginBottom="5.6pt" orientation="landscape" autoLength="false" monochromeDisplay="true" printColorDisplay="false" printColorsID="0" paperColor="#FFFFFF" paperInk="#000000" split="1" format="${tape.format}" backgroundTheme="0" printerID="26672" printerName="Brother PT-P750W"></style:paper>`
        + `<style:cutLine regularCut="0pt" freeCut=""></style:cutLine><style:backGround x="5.6pt" y="2.8pt" width="${pt(long - 11.2)}" height="${pt(print)}" brushStyle="NULL" brushId="0" userPattern="NONE" userPatternId="0" color="#000000" printColorNumber="1" backColor="#FFFFFF" backPrintColorNumber="0"></style:backGround><pt:objects>${body}</pt:objects></style:sheet>`;
    });
    const ns = 'http://schemas.brother.info/ptouch/2007/lbx/', head = '<?xml version="1.0" encoding="UTF-8"?>\n', now = new Date().toISOString().slice(0, 19) + 'Z';
    const label = `${head}<pt:document xmlns:pt="${ns}main" ${['style', 'text', 'draw', 'image', 'barcode', 'database', 'table', 'cable'].map((x) => `xmlns:${x}="${ns}${x}"`).join(' ')} version="1.11" generator="P-touch Editor 6.13.0.0 Windows"><pt:body currentSheet="${esc(labels[0].chip)}" direction="LTR">${sheets.join('')}</pt:body></pt:document>\n`;
    const prop = `${head}<meta:properties xmlns:meta="${ns}meta" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"><meta:appName>P-touch Editor 6.13.0.0 Windows</meta:appName><dc:title></dc:title><dc:subject></dc:subject><dc:creator></dc:creator><meta:keyword></meta:keyword><dc:description></dc:description><meta:template></meta:template><dcterms:created>${now}</dcterms:created><dcterms:modified>${now}</dcterms:modified><meta:lastPrinted>${now}</meta:lastPrinted><meta:modifiedBy></meta:modifiedBy><meta:revision>1</meta:revision><meta:editTime>0</meta:editTime><meta:numPages>1</meta:numPages><meta:numWords>0</meta:numWords><meta:numChars>0</meta:numChars><meta:security>0</meta:security><meta:transferScript></meta:transferScript></meta:properties>\n`;
    const parts = [];
    for (const [name, xml] of [['label.xml', label], ['prop.xml', prop]]) {
      const data = new TextEncoder().encode(xml), zip = new Blob([data]).stream().pipeThrough(new CompressionStream('deflate-raw'));
      parts.push({ name, data, packed: new Uint8Array(await new Response(zip).arrayBuffer()) });
    }
    return M.zipStore(parts);
  }
  const labelTable = (labels) => '\ufeff' + [t('labels.columns').split(',')].concat(labels.map((l) => [l.chip, l.id, l.version, l.socket, l.sum, today(), l.mods, l.short, l.long]))
    .map((r) => r.map((x) => `"${x}"`).join(',')).join('\r\n') + '\r\n';
  function log(s) { const l = $('log'); l.hidden = false; l.textContent += s + '\n'; }
  $('start').addEventListener('click', async () => {
    $('log').textContent = ''; $('download').hidden = true; state.dl = null; $('start').disabled = true;
    const chosen = choice();
    try {
      const files = [], lines = [], version = targetVersion();
      const name = (id) => modById(id).title + ' ' + M.VERSIONS[version][id];
      lines.push(t('readme.head'), t('readme.created', new Date().toLocaleString(I.lang === 'de' ? 'de-DE' : 'en-GB')), '',
        t('readme.warn'), '');
      const sel = M.MODS.map((m) => m.id).filter((id) => state.selected.has(id));
      for (const id of sel) log(id === 'params' ? t('log.params', name(id), version) : t('log.probe', name(id)));
      const built = M.build(state.chips, sel, version, state.params), out = built.chips, r = built.reports;
      if (r.params) {
        const k = r.params;
        lines.push(t('readme.params', name('params'), version),
          t('readme.source', state.paramsName, state.params.format + (state.params.ident ? ', ' + state.params.ident : '')),
          t('readme.counts', k.changed, k.same),
          t('readme.grown', k.grown.map((x) => 'M' + String(x).padStart(5, '0')).join(', ') || '–'),
          t('readme.noRoom', k.noRoom.map((x) => 'M' + x).join(', ') || '–'),
          t('readme.notIn', k.notInTap.map((x) => 'M' + x).join(', ') || '–'),
          t('readme.sum'), t('readme.behaviour'),
          version === '4.274B' ? t('readme.v4274') : t('readme.v707'), '');
        log(t('log.paramsDone', k.changed));
      }
      if (r.probe) lines.push(t('readme.probe', name('probe')), t('readme.probeUse'), '');
      if (r.live) lines.push(t('readme.probe', name('live')), t('readme.nsiInfo', r.live.payloadBytes, P.liveSource), t('readme.liveUse'), '');
      if (r.baud) {
        lines.push(t('readme.probe', name('baud')), t('readme.nsiInfo', r.baud.payloadBytes, P.baudSource), t('readme.baudUse'));
        if (r.live) lines.push(t('readme.baudLive'));
        lines.push('');
      }
      if (r.extra) {
        for (const id of M.EXTRA) if (sel.includes(id)) lines.push(t('readme.extra', name(id)), '  ' + modById(id).text);
        lines.push(t('readme.extraUse'), '');
      }
      // identification: what to write on the EPROMs
      const mark = {}, labels = [];
      lines.push(t('readme.labels'));
      log(t('log.labels'));
      for (const g of built.groups) {
        const chips = g.ids.map((id) => M.BY_ID[id].chip), mods = modList(g);
        for (const id of g.ids) mark[id] = g;
        lines.push(`  ${(g.card + ' ' + chips.join(' ')).padEnd(13)}${g.id}   ${mods}`);
        log(`  ${(g.card + ' ' + chips.join(' ')).padEnd(13)}${g.id}   ${mods}`);
      }
      lines.push(t('readme.labelsHint'), '');
      lines.push(t('readme.swap'));
      for (const id of Object.keys(out).sort().reverse()) {
        const k = M.BY_ID[id], img = out[id], choice = state.eprom[img.length];
        const x = choice ? M.expandImage(img, choice) : null;
        const fn = `${k.board.replace(/ /g, '_')}_Chip_${k.chip}${k.ic !== k.chip ? '_' + k.ic : ''}_${mark[id].id}${x ? '_' + x.eprom.id : ''}.BIN`;
        files.unshift({ name: fn, data: x ? x.data : img });
        lines.push(t('readme.chip', fn, k.board, k.chip, k.ic !== k.chip ? t('readme.chipSocket', k.ic) : ''),
          t('readme.shaNew', await M.sha256(img)), t('readme.shaOrig', k.sha256));
        const data = x ? x.data : img, sum = (data.reduce((a, b) => a + b, 0) & 0xffff).toString(16).toUpperCase().padStart(4, '0');
        lines.push(t('readme.burn', mark[id].id, sum));
        labels.unshift({ chip: `${mark[id].card} ${k.chip}`, socket: k.ic !== k.chip ? k.ic : '', version, id: mark[id].id, sum, mods: modList(mark[id]), short: modList(mark[id], true), long: LABEL_MM[(x ? x.eprom : M.EPROMS.find((e) => e.id === M.ORIGINAL_EPROM[img.length])).pins] });
        if (x) lines.push(t('readme.eprom', x.eprom.label, x.copies), t('readme.shaFile', await M.sha256(x.data)));
        log(`  ${fn}`);
      }
      files.push({ name: t('readme.file'), data: new TextEncoder().encode(lines.join('\r\n') + '\r\n') });
      for (const mm of [12, 9]) files.push({ name: t('labels.file', mm), data: new TextEncoder().encode(labelSheet(labels, mm)) });
      for (const mm of [12, 9]) files.push({ name: t('labels.lbx', mm), data: await labelLbx(labels, mm) });
      files.push({ name: t('labels.table'), data: new TextEncoder().encode(labelTable(labels)) });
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
