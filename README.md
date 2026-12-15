# Deckel Dialog 11 – Firmware-Modder

Interaktive Seite: **https://zendonir.github.io/Deckel-Dialog-11-Firmware-Mod/**

1. Mods auswählen.
2. Die angezeigten Original-EPROM-Abbilder (Version 7.07) und, falls verlangt, die
   Parameter-Datei (TAP, KD7-Export) hochladen. Einzeldateien oder ein ZIP.
   **Dateinamen sind egal**: Jede Datei wird am Inhalt (SHA-256) erkannt.
3. *Start* – das fertige Paket (geänderte EPROMs, LIESMICH mit Sockel und
   Prüfsummen, ggf. PC-Client) wird heruntergeladen.

Alles läuft lokal im Browser. Es wird nichts hochgeladen. Dieses Repository
enthält **keine Firmware**, nur Prüfsummen der Originale und eigene Nutzlasten.

## Mods

| Mod | Ändert | Stand |
|---|---|---|
| Maschinenparameter fest ins NPP-ROM (KDEPR) | NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80) | im Emulator geprüft |
| NSI-Link V0.4 (nur lesen) | NSI-02 Chips A, B (IC51, IC52) | ALPHA, Emulator |
| NSI-Link V0.5 (feste SPS-Sätze) | NSI-02 Chips A, B (IC51, IC52) | ALPHA, Emulator |

### KDEPR
- Die NPP liest beim Start mit **leerem CMOS** jeden fehlenden Maschinenparameter aus
  dem ROM-Satz KDEPR. Im Original stehen dort Nullen. Der Mod trägt die Werte aus deiner
  TAP ein.
- Mit gültigem CMOS liest die NPP den ROM-Satz nicht. Das CMOS bleibt unverändert
  (im Emulator byte-identisch zur Original-Firmware).
- Die NPP-ROM-Prüfung (Bytesumme 0x420–0x17FFFF, Sollwert bei 0x414, sonst Fehler
  1013) bleibt gültig: Der Unterschied wird in ungenutzten 0xFF-Bytes derselben Bank
  ausgeglichen.
- Nicht übernommen: Kenntexte M65000 und M65033–M65037 (im ROM ohne Platz).
- Werte-Kodierung: Ganzzahl mit Vorzeichen in 1, 2 oder 4 Byte. Dezimalwerte werden
  ×1000 als 32 Bit gespeichert, Achsbuchstaben als ein ASCII-Byte.

Analyse und Nachweise: Repository *Deckel-Dialog-11-Reverse-Engineering*,
`docs/NSI_BIDIRECTIONAL_LINK.md` und `docs/NSI_V04_V05_SPS_ABBILD.md`.

## Sicherheit
Experimentell, nicht an der Maschine geprüft. Original-EPROMs aufbewahren und
Parameter sichern. Probieren nur mit fachkundiger Person und mit gesicherter Maschine
(keine Bewegung, keine Spindel). Keine Umgehung von Schutzeinrichtungen.

## Entwicklung
- `mods.js` – Kern (Erkennung, Patches, ZIP), läuft im Browser und in Node.
- `payloads.js` – erzeugt von `tools/build_payloads.py`: NSI-Hooks (eigener Code,
  Quelle Commit `0a08355`) und PC-Client.
- Test gegen die geprüften Referenz-Builds (Firmware nötig, nicht im Repo):
  `D11_ZIP=EPROM_Original.zip D11_TAP=maschine.TAP node tests/test_mods.js`
