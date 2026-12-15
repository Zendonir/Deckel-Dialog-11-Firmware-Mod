/* Dialog 11 firmware modder: texts in German and English (browser and Node).
 * t(key, a, b, ...) replaces {0}, {1}, ... with the arguments.
 * The chosen language is kept in localStorage; first visit follows the browser.
 */
(function (root) {
  'use strict';

  const de = {
    'page.title': 'Deckel Dialog 11 – Firmware-Modder',
    'page.sub': 'Für Firmware-Stand 7.07 und 4.274B. Alles läuft lokal in deinem Browser: Es wird nichts hochgeladen, und auf dieser Seite liegt keine Firmware.',
    'page.warn': '<strong>Experimentell.</strong> Die Mods sind nur im Emulator bzw. statisch geprüft. Bewahre die Original-EPROMs auf und sichere die Maschinenparameter, bevor du etwas tauschst. Probieren nur mit fachkundiger Person und mit gesicherter Maschine (keine Bewegung, keine Spindel).',
    'step1': 'Mods auswählen',
    'step2': 'Original-Firmware hochladen',
    'step2.hint': 'Jede Datei wird am Inhalt (Prüfsumme) erkannt, der Dateiname ist egal. Einzelne EPROM-Abbilder oder ein ZIP gehen beide.',
    'step2.drop': '<strong>EPROM-Abbilder hierher ziehen</strong> oder klicken zum Auswählen',
    'step3': 'Paket bauen',
    'start': 'Start',
    'download': 'Paket herunterladen',
    'download.full': 'Paket herunterladen ({0}, {1} KiB)',
    'footer': 'Quelle: {0}. Keine Gewähr. Nicht für den Produktionsbetrieb.',
    'lang.switch': 'Sprache',

    'needs.none': 'Erst einen Mod auswählen.',
    'needs.choice': '{0}: {1} (der Stand ergibt sich aus Parameterdatei oder Firmware)',
    'needs.choiceItem': '{0}: Chips {1}',
    'needs.or': ' – oder – ',
    'needs.chip': '{0} Chip {1}{2} – für {3}',
    'needs.socket': ' (Sockel {0})',
    'needs.noParams': 'Parameterdatei fehlt (Feld beim Mod „Parameter-Hardcoding“).',
    'needs.mismatch': 'Parameterdatei ist für {0}, hochgeladen ist NPP-Firmware {1}.',
    'needs.nsi4274': 'Den NSI-Link gibt es nur für NSI 7.07. Für die NSI 4.274B ist er noch nicht portiert.',

    'params.upload': 'Parameterdatei hochladen',
    'params.uploadHint': 'TAP, PAR oder andere Textliste mit M-Nummern – das Format wird am Inhalt erkannt',
    'params.ok': '✓ {0}: {1}, {2} Parameter',
    'params.version': ', Firmware-Stand {0}',
    'params.noVersion': ', Firmware-Stand nicht angegeben',
    'params.note': ' (Hinweis: {0})',
    'params.bad': '✗ {0}: keine Parameterdatei ({1})',

    'loaded.zip': '{0}: ZIP, {1} passende EPROM-Abbilder gefunden',
    'loaded.known': '{0}: erkannt als {1} Chip {2}',
    'loaded.other': '{0}: Original {1} – für die gewählten Mods nicht nötig',
    'loaded.unknown': '{0}: keine bekannte Original-Firmware (7.07 / 4.274B){1}',
    'loaded.isParams': ' – das ist eine Parameterdatei: bitte beim Mod „Parameter-Hardcoding“ hochladen',

    'log.params': '▶ {0} (Firmware {1})',
    'log.paramsDone': '  {0} Werte übernommen, Prüfsumme ausgeglichen',
    'log.nsi': '▶ {0}, {1}',
    'log.nsiDone': '  Nutzlast eingesetzt, Prüfsumme {0}',
    'log.done': '✓ Fertig.',
    'log.error': '✗ Fehler: {0}',

    'readme.file': 'LIESMICH.txt',
    'readme.head': 'Deckel Dialog 11 – gemoddete Firmware',
    'readme.created': 'Erstellt: {0}',
    'readme.warn': 'EXPERIMENTELL. Original-EPROMs aufbewahren, Parameter vorher sichern.',
    'readme.params': 'Mod: {0} – Firmware-Stand {1}',
    'readme.source': '  Parameterquelle: {0} ({1})',
    'readme.counts': '  {0} Werte übernommen, {1} schon gleich',
    'readme.noRoom': '  Ohne Platz im ROM (nicht übernommen): {0}',
    'readme.notIn': '  Nicht in der Parameterdatei (bleiben 0): {0}',
    'readme.sum': '  NPP-ROM-Prüfsumme unverändert (Ausgleich im ungenutzten Füllbereich).',
    'readme.behaviour': '  Verhalten: CMOS leer -> Steuerung nimmt diese Werte; CMOS mit Daten -> keine Änderung.',
    'readme.v4274': '  Stand 4.274B: Aufbau und ROM-Summen geprüft, nicht im Emulator gelaufen.',
    'readme.v707': '  Stand 7.07: im Emulator geprüft.',
    'readme.nsi': 'Mod: {0} – {1}',
    'readme.nsiInfo': '  Nutzlast {0} Byte, NSI-Prüfsumme neu {1}, Quelle {2}',
    'readme.client': '  PC-Client im Ordner pc/ (Python 3, pyserial).',
    'readme.swap': 'Zu tauschende EPROMs (alle anderen bleiben original):',
    'readme.chip': '  {0}  ->  {1}, Chip {2}{3}',
    'readme.chipSocket': ', Sockel {0}',
    'readme.shaNew': '    SHA-256 neu:      {0}',
    'readme.shaOrig': '    SHA-256 original: {0}',

    'mod.params.title': 'Parameter-Hardcoding',
    'mod.params.text': 'Deine Maschinenparameter werden fest ins NPP-ROM geschrieben (Satz KDEPR). Ist das CMOS leer (z. B. nach Batterieausfall), arbeitet die Steuerung mit diesen Werten statt mit Nullen. Sind Daten im CMOS, ändert sich nichts. Es ändern sich nur 4 NPP-EPROMs (7.07: I, K, L, M – 4.274B: A, B, C, D).',
    'mod.params.status': '7.07 im Emulator geprüft · 4.274B statisch geprüft (Aufbau, ROM-Summen)',
    'mod.nsi.title': 'Erweiterte Live-Kommunikation (NSI-Link)',
    'mod.nsi.text': 'Live-Daten über die serielle Schnittstelle nach dem NSI-Link-Protokoll: Rohdaten, KRam, SPS-Abbild. Ändert NSI-EPROMs A und B, PC-Client liegt bei. Nur für NSI 7.07.',
    'mod.nsi.status': 'ALPHA, nur im Emulator geprüft',
    'mod.nsi.v05': 'Protokoll V0.5 – lesen + feste SPS-Sätze M/I/Q/K (empfohlen)',
    'mod.nsi.v04': 'Protokoll V0.4 – nur lesen',

    'err.noMpg': 'Keine MPG-Daten gefunden (kein "%").',
    'err.noHead': 'Zeile {0}: kein MPG-Blockkopf',
    'err.badEntry': 'Zeile {0}: ungültiger Eintrag',
    'err.cut': 'MPG{0}: Block abgeschnitten',
    'warn.sum': 'MPG{0}: Prüfsumme stimmt nicht',
    'err.emptyTap': 'Leere TAP-Datei',
    'err.noKdepr': 'KDEPR-Satz nicht gefunden',
    'err.badBlocks': 'KDEPR-Blockliste ungültig',
    'err.noBlocks': 'KDEPR ohne Blöcke',
    'err.char': 'Zeichen erwartet, "{0}" gefunden',
    'err.decimal': 'Dezimalwert "{0}" passt nicht',
    'err.unreadable': 'Wert "{0}" nicht lesbar',
    'err.range': 'Wert {0} passt nicht in {1} Byte',
    'err.noNpp': 'NPP-EPROMs für den Parameter-Mod fehlen',
    'err.filler': 'Füllbereich nicht leer: unbekannte Firmware',
    'err.values': 'Parameterwerte passen nicht ins ROM:\n{0}',
    'err.compensate': 'Prüfsummenausgleich fehlgeschlagen',
    'err.nsiHead': 'NSI-Prüfsummenkopf unbekannt',
    'err.nsiHook': 'NSI-Einsprung unbekannt (schon gemoddet?)',
    'err.nsiSpace': 'NSI-Erweiterungsbereich belegt',
    'err.size': 'Größe passt nicht zu einer Parameterdatei',
    'err.binary': 'Binärdaten, keine Parameterdatei',
    'fmt.text': 'Textliste',
    'warn.lines': 'kein %MPG-Format, Zeilen einzeln gelesen',
    'err.few': 'zu wenige Maschinenparameter ({0})',
    'err.zip': 'Kein gültiges ZIP',
    'err.zipDir': 'ZIP-Verzeichnis beschädigt',
  };

  const en = {
    'page.title': 'Deckel Dialog 11 – Firmware Modder',
    'page.sub': 'For firmware 7.07 and 4.274B. Everything runs locally in your browser: nothing is uploaded, and this site holds no firmware.',
    'page.warn': '<strong>Experimental.</strong> The mods have only been checked in the emulator or statically. Keep the original EPROMs and back up the machine parameters before you swap anything. Try it only with a qualified person and a secured machine (no motion, no spindle).',
    'step1': 'Select mods',
    'step2': 'Upload original firmware',
    'step2.hint': 'Each file is recognised by its content (checksum); the file name does not matter. Single EPROM images or a ZIP both work.',
    'step2.drop': '<strong>Drop EPROM images here</strong> or click to choose',
    'step3': 'Build package',
    'start': 'Start',
    'download': 'Download package',
    'download.full': 'Download package ({0}, {1} KiB)',
    'footer': 'Source: {0}. No warranty. Not for production use.',
    'lang.switch': 'Language',

    'needs.none': 'Select a mod first.',
    'needs.choice': '{0}: {1} (the version follows from the parameter file or the firmware)',
    'needs.choiceItem': '{0}: chips {1}',
    'needs.or': ' – or – ',
    'needs.chip': '{0} chip {1}{2} – for {3}',
    'needs.socket': ' (socket {0})',
    'needs.noParams': 'Parameter file missing (field at the mod “Parameter hardcoding”).',
    'needs.mismatch': 'The parameter file is for {0}, but the uploaded NPP firmware is {1}.',
    'needs.nsi4274': 'The NSI link exists only for NSI 7.07. It has not been ported to NSI 4.274B yet.',

    'params.upload': 'Upload parameter file',
    'params.uploadHint': 'TAP, PAR or another text list with M numbers – the format is recognised by content',
    'params.ok': '✓ {0}: {1}, {2} parameters',
    'params.version': ', firmware {0}',
    'params.noVersion': ', firmware version not stated',
    'params.note': ' (note: {0})',
    'params.bad': '✗ {0}: not a parameter file ({1})',

    'loaded.zip': '{0}: ZIP, {1} matching EPROM images found',
    'loaded.known': '{0}: recognised as {1} chip {2}',
    'loaded.other': '{0}: original {1} – not needed for the selected mods',
    'loaded.unknown': '{0}: not a known original firmware (7.07 / 4.274B){1}',
    'loaded.isParams': ' – this is a parameter file: please upload it at the mod “Parameter hardcoding”',

    'log.params': '▶ {0} (firmware {1})',
    'log.paramsDone': '  {0} values applied, checksum compensated',
    'log.nsi': '▶ {0}, {1}',
    'log.nsiDone': '  Payload inserted, checksum {0}',
    'log.done': '✓ Done.',
    'log.error': '✗ Error: {0}',

    'readme.file': 'README.txt',
    'readme.head': 'Deckel Dialog 11 – modded firmware',
    'readme.created': 'Created: {0}',
    'readme.warn': 'EXPERIMENTAL. Keep the original EPROMs, back up the parameters first.',
    'readme.params': 'Mod: {0} – firmware {1}',
    'readme.source': '  Parameter source: {0} ({1})',
    'readme.counts': '  {0} values applied, {1} already equal',
    'readme.noRoom': '  No room in ROM (not applied): {0}',
    'readme.notIn': '  Not in the parameter file (stay 0): {0}',
    'readme.sum': '  NPP ROM checksum unchanged (compensated in unused filler).',
    'readme.behaviour': '  Behaviour: CMOS empty -> control uses these values; CMOS with data -> no change.',
    'readme.v4274': '  Version 4.274B: structure and ROM sums checked, not run in the emulator.',
    'readme.v707': '  Version 7.07: checked in the emulator.',
    'readme.nsi': 'Mod: {0} – {1}',
    'readme.nsiInfo': '  Payload {0} bytes, new NSI checksum {1}, source {2}',
    'readme.client': '  PC client in folder pc/ (Python 3, pyserial).',
    'readme.swap': 'EPROMs to swap (all others stay original):',
    'readme.chip': '  {0}  ->  {1}, chip {2}{3}',
    'readme.chipSocket': ', socket {0}',
    'readme.shaNew': '    SHA-256 new:      {0}',
    'readme.shaOrig': '    SHA-256 original: {0}',

    'mod.params.title': 'Parameter hardcoding',
    'mod.params.text': 'Your machine parameters are written permanently into the NPP ROM (set KDEPR). If the CMOS is empty (e.g. after a battery failure), the control works with these values instead of zeros. If the CMOS holds data, nothing changes. Only 4 NPP EPROMs change (7.07: I, K, L, M – 4.274B: A, B, C, D).',
    'mod.params.status': '7.07 checked in the emulator · 4.274B checked statically (structure, ROM sums)',
    'mod.nsi.title': 'Extended live communication (NSI link)',
    'mod.nsi.text': 'Live data over the serial port using the NSI link protocol: raw data, KRam, PLC image. Changes NSI EPROMs A and B, PC client included. NSI 7.07 only.',
    'mod.nsi.status': 'ALPHA, checked in the emulator only',
    'mod.nsi.v05': 'Protocol V0.5 – read + fixed PLC records M/I/Q/K (recommended)',
    'mod.nsi.v04': 'Protocol V0.4 – read only',

    'err.noMpg': 'No MPG data found (no "%").',
    'err.noHead': 'Line {0}: no MPG block header',
    'err.badEntry': 'Line {0}: invalid entry',
    'err.cut': 'MPG{0}: block cut off',
    'warn.sum': 'MPG{0}: checksum does not match',
    'err.emptyTap': 'Empty TAP file',
    'err.noKdepr': 'KDEPR set not found',
    'err.badBlocks': 'KDEPR block list invalid',
    'err.noBlocks': 'KDEPR without blocks',
    'err.char': 'Character expected, found "{0}"',
    'err.decimal': 'Decimal value "{0}" does not fit',
    'err.unreadable': 'Value "{0}" not readable',
    'err.range': 'Value {0} does not fit in {1} bytes',
    'err.noNpp': 'NPP EPROMs for the parameter mod are missing',
    'err.filler': 'Filler area not empty: unknown firmware',
    'err.values': 'Parameter values do not fit into the ROM:\n{0}',
    'err.compensate': 'Checksum compensation failed',
    'err.nsiHead': 'NSI checksum header unknown',
    'err.nsiHook': 'NSI hook unknown (already modded?)',
    'err.nsiSpace': 'NSI extension area in use',
    'err.size': 'Size does not fit a parameter file',
    'err.binary': 'Binary data, not a parameter file',
    'fmt.text': 'Text list',
    'warn.lines': 'no %MPG format, lines read one by one',
    'err.few': 'too few machine parameters ({0})',
    'err.zip': 'Not a valid ZIP',
    'err.zipDir': 'ZIP directory damaged',
  };

  const DICT = { de, en };
  const store = (() => { try { return root.localStorage; } catch (e) { return null; } })();
  let lang = (store && store.getItem('d11lang')) ||
    (root.navigator && /^de\b/i.test(root.navigator.language || '') ? 'de' : (root.navigator ? 'en' : 'de'));
  if (!DICT[lang]) lang = 'de';
  const listeners = [];

  function t(key, ...args) {
    const s = DICT[lang][key] !== undefined ? DICT[lang][key] : (de[key] !== undefined ? de[key] : key);
    return s.replace(/\{(\d+)\}/g, (m, i) => (args[i] !== undefined ? String(args[i]) : m));
  }
  function setLang(l) {
    if (!DICT[l] || l === lang) return;
    lang = l;
    if (store) try { store.setItem('d11lang', l); } catch (e) { /* private mode */ }
    for (const f of listeners) f(l);
  }

  root.D11I18n = { t, setLang, get lang() { return lang; }, onChange: (f) => listeners.push(f), DICT };
  if (typeof module !== 'undefined') module.exports = root.D11I18n;
})(typeof globalThis !== 'undefined' ? globalThis : this);
