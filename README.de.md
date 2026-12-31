# Deckel Dialog 11 – Firmware-Modder

🌐 [English](README.md) | **Deutsch**

Interaktive Seite: **https://zendonir.github.io/Deckel-Dialog-11-Firmware-Mod/**

1. Mods per Checkbox auswählen.
2. Beim **Parameter-Hardcoding** die Parameterdatei im eigenen Feld daneben hochladen.
   Das Format ist egal (TAP, PAR-Export, Textliste mit M-Nummern). Die Seite prüft
   am Inhalt, ob es eine Parameterdatei ist. Die Maschinenwerte gelten für jeden
   Firmware-Stand (gleiche M-Nummern). Der Ziel-Stand richtet sich deshalb nach der
   hochgeladenen Firmware, nicht nach der Parameterdatei; er lässt sich beim Mod auch
   fest wählen (7.07 oder 4.274B). Parameter, die in der Datei fehlen, werden aus der
   Original-Firmware übernommen und stehen in der LIESMICH.
3. Alle Original-EPROM-Abbilder hochladen, einzeln oder als ZIP. Die Seite nimmt nur die,
   die sie braucht, und nennt nur, was noch fehlt (bei fest gewählter Ziel-Firmware
   zeigt sie die Liste der nötigen Chips).
   **Dateinamen sind egal**: Jede Datei wird am Inhalt (SHA-256) erkannt.
4. Optional: **Ziel-EPROM** wählen, wenn du einen größeren Typ brennst (NPP original
   27C010, NSI original 27C512). Die Datei enthält dann den Inhalt 2×, 4× oder 8×
   hintereinander, damit die zusätzlichen Adressleitungen egal sind. Im Brenner den Typ
   einstellen und die ganze Datei brennen. 32-polige Typen in 28-poligen Sockeln
   brauchen einen Adapter.
5. *Start* – das fertige Paket (geänderte EPROMs, LIESMICH bzw. README mit Chip/Sockel und
   Prüfsummen, ggf. PC-Client) wird heruntergeladen.

Die Seite gibt es auf Deutsch und Englisch (Umschalter oben rechts). Beim ersten Besuch
richtet sie sich nach der Browsersprache, danach merkt sie sich die Wahl. Die Texte
stehen in `i18n.js`.

Alles läuft lokal im Browser. Es wird nichts hochgeladen. Dieses Repository
enthält **keine Firmware**, nur Prüfsummen der Originale und eigene Nutzlasten.

## Mods

🟢 läuft an einer Maschine · 🟡 dort noch nicht bestätigt, kann Probleme machen

| Mod | Firmware-Stand | Ändert | Prüfstand |
|---|---|---|---|
| Parameter-Hardcoding, Version 0.2 | 7.07 | NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 an einer Maschine geprüft (7.07) |
| Parameter-Hardcoding, Version 0.2 | 4.274B | NPP Chips A, B, C, D | 🟡 im Emulator geprüft |
| 3D-Taster: Antast-Menü mit Nullpunkt, Mitte und Rotation, Version 0.7 (Beta) | 7.07 | NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80), NGE-01 Chips G, H (IC17, IC18) | 🟢 läuft an einer Maschine (7.07), Funktion nur im Emulator geprüft |
| 3D-Taster, Version 0.7 (Beta) | 4.274B | NPP Chips A, B, C, D, NGE Chips G, H | 🟡 im Emulator geprüft |
| Live-Link: PC-Verbindung mit D11 Link, Version 0.21 (Beta) | NSI 7.07 | NSI-02 Chips A, B (IC51, IC52) | 🟢 an einer Maschine geprüft (7.07) |
| Live-Link, Version 0.21 (Beta) | 4.274B | NSI Chips A, B | 🟡 im Emulator geprüft |
| Baudratenerweiterung: 38400 und 57600 Baud, Version 0.9 (Beta) | 7.07 | NPP-04 Chips E, F, G, H (IC68, IC67, IC65, IC66), NSI-02 Chips A, B (IC51, IC52) | 🟢 an einer Maschine geprüft (7.07) |
| Baudratenerweiterung, Version 0.9 (Beta) | 4.274B | NPP Chips N, O, P, Q, NSI Chips A, B | 🟡 im Emulator geprüft |
| Bildschirmschoner, Version 0.4 (Beta) | 7.07 | NGE-01 Chips G, H (IC17, IC18) | 🟢 an einer Maschine gestartet (7.07), Funktion nur im Emulator geprüft |
| Bildschirmschoner, Version 0.4 (Beta) | 4.274B | NGE Chips G, H | 🟡 im Emulator geprüft |
| Fehlerschreiber, Version 0.4 (Beta) | 7.07 | NGE-01 Chips G, H (IC17, IC18), NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 an einer Maschine gestartet (7.07), Funktion nur im Emulator geprüft |
| Fehlerschreiber, Version 0.4 (Beta) | 4.274B | NGE Chips G, H, NPP Chips A, B, C, D | 🟡 im Emulator geprüft |
| Meldungsspeicher, Version 0.4 (Beta) | 7.07 | NGE-01 Chips G, H (IC17, IC18), NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 an einer Maschine gestartet (7.07), Funktion nur im Emulator geprüft |
| Meldungsspeicher, Version 0.4 (Beta) | 4.274B | NGE Chips G, H, NPP Chips A, B, C, D | 🟡 im Emulator geprüft |
| Rechnen im Eingabefeld, Version 0.2 (Beta) | 7.07 | NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 an einer Maschine gestartet (7.07), Funktion nur im Emulator geprüft |
| Rechnen im Eingabefeld, Version 0.2 (Beta) | 4.274B | NPP Chips A, B, C, D | 🟡 im Emulator geprüft |
| Fortschrittsanzeige, Version 0.4 (Beta) | 7.07 | NGE-01 Chips G, H (IC17, IC18), NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 an einer Maschine gestartet (7.07), Funktion nur im Emulator geprüft |
| Fortschrittsanzeige, Version 0.4 (Beta) | 4.274B | NGE Chips G, H, NPP Chips A, B, C, D | 🟡 im Emulator geprüft |
| Werkzeug-Standzeit, Version 0.4 (Beta) | 7.07 | NGE-01 Chips G, H (IC17, IC18), NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 an einer Maschine gestartet (7.07), Funktion nur im Emulator geprüft |
| Werkzeug-Standzeit, Version 0.4 (Beta) | 4.274B | NGE Chips G, H, NPP Chips A, B, C, D | 🟡 im Emulator geprüft |
| Versionsanzeige, Version 0.5 (Beta) | 7.07 | NGE-01 Chips G, H (IC17, IC18), NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 an einer Maschine gestartet (7.07), Funktion nur im Emulator geprüft |
| Versionsanzeige, Version 0.5 (Beta) | 4.274B | NGE Chips G, H, NPP Chips A, B, C, D | 🟡 im Emulator geprüft |
| Programmlauf mit Folgesätzen, Version 0.3 (Beta) | 7.07 | NGE-01 Chips G, H (IC17, IC18) | 🟢 an einer Maschine gestartet (7.07), Funktion nur im Emulator geprüft |
| Programmlauf mit Folgesätzen, Version 0.3 (Beta) | 4.274B | NGE Chips G, H | 🟡 im Emulator geprüft |
| Eigene geführte Zyklen, Version 0.2 (Beta) | 7.07 | NGE-01 Chips G, H (IC17, IC18), NPP-04 Chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟡 Version 0.1 an einer Maschine gestartet (7.07), 0.2 nur im Emulator geprüft |

Jeder Mod läuft allein und in jeder Mischung mit den anderen. Ändern mehrere Mods
dasselbe EPROM, enthält die Datei alle gewählten Änderungen.

Alle Mods gibt es für 7.07 und 4.274B. Die Seite erkennt den Stand an deinen EPROMs.
Die unten genannten Adressen gelten für 7.07. Mit 4.274B meldet die Steuerung ihren freien
Programmspeicher nicht: D11 Link kann dort nicht vorab sagen, dass ein Programm zu groß ist.

### Versionen und Beschriftung
Jeder Mod hat je Firmware-Stand eine eigene Versionsnummer. Sie steht auf der Seite, in der
LIESMICH und in den EPROMs und steigt mit jeder Änderung am Inhalt.

Dazu bekommt jede EPROM-Gruppe einer Karte einen **Stand** aus 4 Zeichen, zum Beispiel
`NPP I K L M  B2B4`. Er wird aus dem Inhalt berechnet: gleicher Inhalt, gleicher Stand. So passt die Beschriftung
mit Chip und Stand (`NPP K  B2B4`) auf jedes EPROM.

- Alle EPROMs einer Gruppe müssen denselben Stand tragen.
- Hat eine Gruppe im neuen Paket denselben Stand wie vorher, muss sie nicht neu gebrannt werden.
- Auch andere Maschinenparameter ergeben einen anderen Stand.

Das Paket enthält die Liste in der LIESMICH, `P-touch_12mm.lbx` und `P-touch_9mm.lbx` für den P-touch Editor (angelegt für den PT-P750W, ein Blatt je EPROM, 27C512 34 mm lang, 27C010 und größer 39 mm; der Punkt links gehört an die Kerbe des EPROMs), `Etiketten_12mm.html` und `Etiketten_9mm.html` (je Bandbreite, ein Etikett je Seite; auf 9 mm ohne Sockel, Summe und Datum) und
`Etiketten.csv` (Datenbank für den P-touch Editor) für einen Etikettendrucker und die Summe jeder
Datei zum Vergleich mit dem Brenner. Der Stand und die Mods stehen auch als lesbarer Text in jedem
geänderten EPROM (Suche nach `D11-MOD`); ausgenommen sind NPP E, F, G, H von 7.07, dort ist kein Platz frei.
Ein ausgelesenes EPROM lässt sich auf der Seite hochladen: Sie nennt Chip, Stand und Mods.
Pakete von vor dem 29.12.2026 haben diese Angaben nicht.

### Parameter-Hardcoding (KDEPR)
- Die NPP liest beim Start mit **leerem CMOS** jeden fehlenden Maschinenparameter aus
  dem ROM-Satz KDEPR. Im Original stehen dort Nullen. Der Mod trägt deine Werte ein.
- Mit gültigem CMOS liest die NPP den ROM-Satz nicht. Das CMOS bleibt unverändert
  (7.07 im Emulator: byte-identisch zur Original-Firmware).
- Beide Stände haben denselben Aufbau: Satz 2 „KDEPR“ mit Blockliste und dem
  Datensatzformat Länge, 02, MP, Wert, Flag. Die Seite findet KDEPR über den Namen,
  nicht über feste Adressen.
- Die NPP-ROM-Prüfung (Bytesumme je Modul) bleibt gültig: Der Unterschied wird in
  ungenutzten 0xFF-Bytes derselben Bank ausgeglichen.
  - 7.07: Modul 0x420–0x17FFFF, Sollwert 0x605F.
  - 4.274B: Bank 0, Modul 0x420–0x7FFFF, Sollwert 0xB280.
- Kenntexte M65000, M65033–M65037 und Kompensationstabellen (z. B. M03999) haben
  eine andere Länge als im ROM. Die Seite baut die betroffenen Blöcke neu (Flag 00) und
  legt sie in den freien 0xFF-Bereich derselben Bank; der Blockzeiger in der KDEPR-Liste
  wird umgesetzt. 7.07 im Emulator: Export nach leerem CMOS = Original-Export.
- Versionstexte (M65002–M65031) gehören zur Firmware und werden nicht vergrößert.
- An der Maschine geprüft (7.07, 21.12.2026): nach gelöschtem CMOS ist der Export
  identisch mit dem Original-Export, Texte und Kompensationstabelle eingeschlossen.
- Werte-Kodierung: Ganzzahl mit Vorzeichen in 1, 2 oder 4 Byte. Dezimalwerte werden
  ×1000 als 32 Bit gespeichert, Achsbuchstaben als ein ASCII-Byte.

### 3D-Taster: Antast-Menü mit Nullpunkt, Mitte und Rotation (Beta)
- Für einen mechanischen 3D-Taster mit Messuhr (Uhr auf 0 = Spindelachse an der Kante).
- Handbetrieb (BA 1): Softkey 4 „Antasten 3D-Taster“ öffnet eine eigene Softkey-Zeile:

  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
  |---|---|---|---|---|---|---|---|
  | X Null | Y Null | Z Null | Mitte 2 Punkte | Kreis 3 Punkte | Rotation 2 Punkte | Rotation löschen | zurück |

- Jede Funktion endet in einer normalen Preset-Eingabe, die der Mod für dich
  tippt (Preset, Buchstaben und Ziffern, Enter, Preset). Die Original-Firmware
  speichert und wendet die Werte an; der Bewegungscode wird nicht verändert.
- X/Y/Z Null: Achse an der aktuellen Position auf 0 (`X0`).
- Mitte: beide Seiten antasten (an jedem Punkt die Taste). Die Achse mit der
  größten Änderung bekommt ihren Nullpunkt in der Mitte.
- Kreis: 3 Punkte einer Bohrung oder eines Zapfens antasten. Beide Achsen der
  Ebene bekommen den Nullpunkt in der Mitte; der Softkey zeigt den Durchmesser
  durch die Antastpunkte (Tastermitte: bei einer Bohrung kommt der
  Tasterdurchmesser dazu).
- Neu (2026-12-26): Mittelpunkt und Durchmesser des Kreises werden gerundet. Vorher wurde
  abgeschnitten, der Durchmesser war dadurch bis 0,005 mm zu klein, im Mittel 0,002 mm.
- Rotation: 2 Punkte entlang einer Kante antasten. Vertikalspindel: Kante in XY,
  Horizontalspindel: Kante in ZX (aus der größeren Änderung von Y und Z). Der
  Winkel geht als `W` in den Preset (0,001°). Die Original-Firmware dreht die
  Programmkoordinaten um den Preset-Nullpunkt, in der Ebene des Programms:
  G17 XY, G18 ZX (Emulator: Preset W30, `G0 X10` endet bei X 8,660 Y 5,000; mit
  G18 bei X 8,660 Z −5,000; Satzfahren ebenso). Tippen und Positionsanzeige
  bleiben auf den Maschinenachsen. Der Softkey zeigt das aktive W.
- Null und Mitte bei aktiver Rotation: Der Nullpunkt wandert entlang der gedrehten
  Achse, bis der angetastete Punkt auf der gedrehten Nulllinie liegt. Dabei ändern
  sich beide Achsen der Ebene, und die Anzeige (Maschinenachsen) steht danach meist
  nicht auf 0.000. Der Softkey zeigt dann „X Null Rot. XY“ usw.
- Genaue Ecke eines schief gespannten Teils: 1. Rotation an einer Kante, 2. Null an
  dieser Kante, 3. Null an der anderen Kante. Ein vor der Rotation angetasteter
  Nullpunkt muss danach neu angetastet werden.
- Zwischen den Punkten einer Messung mit den Richtungstasten fahren und das Menü
  offen lassen: „zurück“, Satzfahren oder ein BA-Wechsel verwirft die Messung.
- Rotation löschen: `W0`. Punkte näher als 1 mm: „zu kurz“, es wird nichts getippt.
- NPP: Code in der Tastenannahme (0x1050A6 → 0x168000), Prüfsummen-Füller ab
  0x16F000. NGE: die neuen Softkey-Texte kommen über einen Hook auf die
  Textsuche der Softkey-Leiste (0x10530C → 0x118000), Füller ab 0x11C000.
  Keine Überschneidung mit dem Parameter-Hardcoding; beides gleichzeitig wählbar.
- Läuft an einer Maschine, das Antasten ist dort noch nicht geprüft. Zuerst Preset `W30` von Hand und ein
  kurzes Programm in der Luft probieren.

### Live-Link: PC-Verbindung mit D11 Link (Beta)
- Die Steuerung antwortet einem PC an der seriellen Schnittstelle ab dem
  Einschalten, an der Maschine muss nichts gestartet werden. Protokoll: die
  LSV2-Prozedur (DIN 66019) und die DNC-Telegramme der Original-Firmware, dazu
  einige neue Lese-Telegramme:

  | Telegramm | Antwort |
  |---|---|
  | `R VR` | Version und freier Programmspeicher |
  | `R PO`, `R PM`, `R ZP` | Position (Werkstück, Maschine), aktiver Nullpunkt und W |
  | `R ST`, `R BL` | Betriebsart, Programm, Satz, Zustand, F, S, Overrides, Werkzeug; Satztext |
  | `R AL` | Meldungsnummer |

- Programme, Werkzeugtabelle und Nullpunktspeicher lassen sich ohne Anwahl von
  DNC extern lesen und schreiben. Schreiben und Löschen sind gesperrt, solange ein
  Programm läuft oder unterbrochen ist. Nachladen startet wie bisher an der Steuerung.
- Braucht das PC-Programm D11 Link (Windows). Download auf der
  Seite oder in `download/`, als Setup (auf Wunsch als Windows-Dienst) oder als ZIP
  ohne Installation, Oberfläche deutsch oder englisch. Mit einem Knopf
  sichert es alle Programme, Makros, Werkzeuge und Nullpunkte.
- Meldungen im Klartext: Die Seite erzeugt die Datei `messages.tsv` im Browser aus
  deinen NGE-EPROMs P und Q (7.07: IC09P, IC10Q). Sie enthält Firmware-Text und ist
  deshalb nicht im Download; bitte nicht weitergeben.
- Fällt der PC beim Nachladen aus, läuft das Programm bis zum Ende des geladenen
  Teils und hält dort an, wie mit der Original-Firmware (Meldung 8103, der
  programmierte Spindelzustand bleibt).
- Seit 0.15 geht ein Start am Pult (Einlesen, Nachladen, Auslesen) nicht mehr
  verloren, wenn der PC gerade fragt. Mit 0.14 kam das vor, vor allem über
  19200 Baud; der Bediener musste abbrechen und neu starten.
- Behoben in 0.16: Wurde am Pult ein Auftrag genau in dem Moment gestartet, in dem eine
  Abfrage des PCs eintraf, konnte die NSI-Karte mit Meldung 4114 „Hardware-Fehler auf
  NSI“ stehen bleiben (sehr selten, im Emulator mit 0.15 gesehen; ältere Versionen haben
  dieselbe Schwachstelle). Danach bekam der PC keine Antwort mehr. 0.15 und älter
  bitte ersetzen.
- **Neu in 0.21:** Nach Meldung 4119 „Kommunikation mit Bedienpult gestört“ richtet die
  Steuerung ihre Schnittstellen neu ein; danach antwortete sie dem PC teils bis zum Ausschalten nicht mehr. Jetzt
  ist die PC-Leitung ohne Neustart wieder da, mit der Rate aus KONFIG I/O. Die Antriebe bleiben nach 4119 aus, bis
  der Bediener sie wieder einschaltet. Neue Abfrage nur zum Lesen: Wiederholungen und Abbrüche auf der Leitung zum
  Bedienpult; D11 Link 0.19.13 schreibt sie ins Protokoll.
- **Behoben in Live-Link 0.20, Baudrate 0.5 und Bildschirmschoner bis Werkzeug-Standzeit 0.3 (Versionsanzeige 0.2) – ältere Stände bitte ersetzen:**
  Die Mods auf NGE und NSI hatten ihre Daten in einem Bereich, den die Karten nicht als RAM haben oder den die Firmware
  nie prüft. An einer Maschine blieb mit den NGE-EPROMs das Bild dunkel, mit den NSI-EPROMs kam Meldung 4114
  „Hardware-Fehler auf NSI“. Der Emulator hatte zu viel RAM und zeigte es nicht. Betroffen sind nur die EPROMs von NGE und NSI.
- Behoben in 0.19: Je nach zufälligem RAM-Inhalt beim Einschalten konnte die Verbindung ausbleiben, bis
  an der Steuerung einmal ein Auftrag lief (z. B. „DNC extern“).
- Neu in 0.18: Ein bei `M0` angehaltenes Programm lässt sich vom PC weder löschen noch überschreiben
  (bis 0.17 verhinderte das nur D11 Link), und nach einem Programmabbruch an der Steuerung gehen
  Senden und Löschen sofort wieder. Der Mod merkt sich außerdem die letzte Meldung der Steuerung:
  D11 Link (0.19.10) sagt damit, wenn ein am Pult eingelesenes Programm nicht übernommen wurde (8202)
  oder die Prüfsumme nicht stimmt (8102). Auf 4.274B lässt sich das angewählte Programm vom PC nicht
  mehr löschen oder ersetzen (wie auf 7.07): Der nächste NC-Start hätte noch die alten Sätze gefahren.
  Vorher dort ein anderes Programm anwählen. Bitte 0.17 auf 4.274B ersetzen.
- Neu in 0.17: zwei Abfragen nur zum Lesen, der Schleppabstand der Achsen (jetzt und größter) und die
  Softkey-Texte des 3D-Taster-Menüs. D11 Link 0.19 zeigt daraus Achsmonitor und Messprotokoll.
  Behoben: Die Drehzahl S am PC stimmte nur, wenn S im ersten Satz des Programms steht; jetzt ist es
  das S vom Bildschirm der Steuerung (Getriebestufe).
- Code ab 0x9F000, Einsprünge 0x85A56, 0x80D32, 0x80D0E, 0x86F70, 0x8F392, 0x83552,
  seit 0.15 auch 0x80CB0, 0x80CD8, 0x94B36, 0x94B5E, 0x8EBA2, 0x8E4D4, 0x8EE58,
  0x8F8E6, seit 0.16 auch 0x8EC98, 0x9279E, 0x935EA, seit 0.17 auch 0x85914, 0x8E7E8, neue Prüfsumme im ROM-Kopf. Die beiden EPROM-Abbilder sind identisch mit dem geprüften
  Stand aus `emulator/d11/nsi_livelink.py`.
- An einer Maschine geprüft (7.07): 70 min bei 57600 Baud, davon 57 min Programmlauf, fast 100.000 Abfragen, alle
  beantwortet. Nachladen und Komplettsicherung sind dort noch nicht geprüft. Zuerst nur lesen, dann ein kleines
  Testprogramm senden, Nachladen zuletzt.

### D11 Link (PC-Programm)
Windows 64 Bit, Oberfläche deutsch oder englisch. Ohne Maschine ausprobieren: `d11-live.exe --demo`.

- **Setup:** Startmenü und Browser-Verknüpfung, auf Wunsch als Windows-Dienst (startet mit
  Windows, ohne Fenster und ohne Anmeldung) und mit den Daten einer bisherigen Version. Braucht
  Administratorrechte. Unter Wine geprüft, an einem echten Windows-PC noch nicht.
- **ZIP:** entpacken und `d11-live.exe` starten.
- Nicht signiert: Windows kann beim ersten Start warnen; dann zuerst die Prüfsumme vergleichen.
- Passt zu den Mods 0.14 bis 0.21; mit 0.13 ohne Maschinenparameter (KD7 bleibt dort stehen).
  Achsmonitor und Einzelheiten zum 3D-Taster brauchen Mod 0.17 oder neuer. Maschinenparameter gehen auch mit
  Original-EPROMs.

| Version | Neu |
|---|---|
| 0.19.16 | Programme mit Kommentar: beim Laden oder Bearbeiten eintragen (bis 32 Zeichen), eigene Spalte in der Liste, steht danach auch im Inhaltsverzeichnis der Steuerung (Emulator) |
| 0.19.15 | Werkzeuge und Nullpunkte: Der Name wird auch erkannt, wenn er an der Steuerung vor den Werten steht. Bis 0.19.14 landeten die Werte dann im Namen und wären beim Senden verloren gegangen |
| 0.19.14 | Werkzeugtabelle mit allen Feldern der Steuerung (R, L, FE, FEU, FZ, FZU, S, X, Y, Z, RV, mm/Zoll, Name); ein Wort, das die Steuerung nicht kennt, wird vor dem Senden abgelehnt, sonst leert sie das Werkzeug ohne Meldung. Namen über 72 Zeichen und Wörter über 16 Zeichen werden ebenfalls abgelehnt. Weniger Last: Pause zwischen zwei Abfragen (1 s, einstellbar), Achsmonitor abschaltbar (Emulator) |
| 0.19.13 | Mit Live-Link 0.21: Störungen der Leitung zum Bedienpult stehen im Protokoll („Leitung zum Bedienpult: …“) (Emulator) |
| 0.19.12 | Laufzeit nach einem Nachladen, das begann, bevor sich der PC bei der frisch eingeschalteten Steuerung gemeldet hatte (dann ohne Live-Daten): zählt ab dem ersten nachgeladenen Block und steht dort als „mehr als …“, vorher viel zu kurz (Emulator) |
| 0.19.11 | Steuerung auf Zoll gestellt: Programme aus dem Baukasten beginnen mit `G71` (mm), Werkzeuge mit `I/M:I` behalten 5 Nachkommastellen und übernehmen die Länge in Zoll, der Kreisdurchmesser im Messprotokoll bleibt in mm. Klarere Texte, wenn eine Übertragung nach einer Leitungsstörung endet, und am Satzende (Emulator) |
| 0.19.10 | Mit Live-Link 0.18: Nach dem Einlesen am Pult (DNC lokal) steht im Protokoll, wenn die Steuerung das Programm nicht übernommen hat (Meldung 8202) oder die Prüfsumme falsch ist (8102). Meldungen am Pult löschen: 7.07 zeigt eine alte nach jedem Einlesen erneut, dann nennt das Protokoll beide Möglichkeiten. Klarerer Text, wenn Löschen abgelehnt wird (Emulator, 7.07 und 4.274B) |
| 0.19.9 | Einlesen über DNC lokal: Hinweis, dass Meldung 8102 an der Steuerung ein fehlerhaftes Programm bedeutet (dort löschen, neu übertragen) |
| 0.19.8 | Ein verlorenes Übertragungsende (EOT) wird noch einmal gesendet: Die Steuerung wartete darauf, Lesen oder Senden brach ab (Emulator, 7.07 und 4.274B) |
| 0.19.7 | Lesen bei gestörter Leitung: Unvollständige Blöcke werden neu angefordert (4.274B wartete ohne Ende), eine von der Steuerung abgebrochene Ausgabe wird neu gelesen (Emulator) |
| 0.19.6 | Übertragungen überstehen einzelne verlorene oder verfälschte Zeichen auf der Leitung: fehlende Pausen und wiederholte Quittungen ergänzt, für die Original-Firmware 7.07 und 4.274B und den Mod (Emulator). Eine nach einem Abbruch wartende Steuerung geht ohne Ausschalten wieder |
| 0.19.5 | Behebt Datenverlust mit Original-Firmware: Nullpunkte senden löschte den Nullpunktspeicher der Steuerung, ohne ihn neu schreiben zu können. Wird jetzt vorher abgewiesen. Mit 4.274B im Emulator geprüft |
| 0.19.4 | Vorschau und Wiedereinstieg an der Originalfirmware im Emulator nachgemessen und berichtigt: Drehung und Ebenenwechsel, Spiegeln, `G59`, Kreise mit `R`, Zyklushöhen, gedrehter Grundnullpunkt. Warnt, wo die Steuerung anhalten würde. An der Maschine angehaltene Programme sind gegen Überschreiben und Löschen gesperrt. Nachladen: kürzere Pause, wiederholte Satznummern, Knopf zum Beenden |
| 0.19.3 | Nachladen: Als Vorlauf zählt nur noch, was die Steuerung sicher abarbeiten kann. Ist die Maschine schneller als die Leitung, warnt D11 Link vorher; hat die Steuerung ohne Meldung angehalten, nennt es NC-Start. Wiedereinstieg: mit `G64` genaue Ecke an der Einstiegsstelle |
| 0.19.2 | Schlichtgang und Gewinde aus Bausteinen laufen mit `G64` durch: kein Halt mitten an der fertigen Wand. Die Vorschau weist auf Programme mit vielen kurzen Sätzen ohne `G64` hin. Der Wiedereinstieg behält `G60`/`G64`. Verlauf und CSV: Zeiten aus dem Sommer waren im Winter eine Stunde falsch. Parametervergleich: Nummern, die auf mehreren Zeilen stehen, werden alle verglichen |
| 0.19.1 | **0.19.0 bitte ersetzen.** Wiedereinstieg: Werkzeugkorrektur `*n`, Drehzahl nach einem Werkzeugwechsel, G54 und Unterprogramme werden richtig behandelt oder abgelehnt. Gewindefräsen fährt nicht mehr unter die Gewindetiefe. Verlauf übersteht Ausschalten mitten im Programm. Werkzeuge mit Unternummer (`TT1*2`) |
| 0.19.0 | Achsmonitor (Schleppabstand kalt und warm), Messprotokoll, Programme aus Bausteinen, Wiedereinstieg nach einem Abbruch, Werkzeuglänge und aktiven Nullpunkt übernehmen |
| 0.18.8 | fragt auch beim Löschen nach, wenn die Steuerung die Anfrage verschluckt |
| 0.18.7 | warnt, wenn das Senden abbrach und an der Steuerung vielleicht nur ein Teil steht |
| 0.18.6 | Einlesen am Pult: weist auf Meldung 8202 hin, wenn es das Programm schon gibt |
| 0.18.5 | bleibt bei erhöhter Baudrate, wenn an der Steuerung die DNC-Seite geöffnet wird |
| 0.18.4 | fragt nach, wenn die Steuerung eine Anfrage verschluckt; wartende Aufträge bleiben stehen |
| 0.18.3 | findet die Steuerung nach einem Abbruch schneller wieder |
| 0.18.2 | abgebrochener Upload wird nicht mehr als halbes Programm gespeichert; Einstellungen überstehen einen Stromausfall |
| 0.18 | Setup und Windows-Dienst |
| 0.17 | 38400 und 57600 Baud als feste Rate |
| 0.16 | hebt die Baudrate selbst an, mit Baudratentest |
| 0.15 | Maschinenparameter im KD-Modus lesen und schreiben (KD7 „MP Transfer“) |

### Baudratenerweiterung
- 38400 und 57600 Baud stehen auf der Seite KONFIG I/O zur Wahl, je Gerät, auf
  Kanal 1 und 2. Reihenfolge dort: … 4800, 9600, 19200, 38400, 57600 (bis 0.5 stand 38400 vor 9600). Die bisherigen
  Raten bleiben. Kein Umbau an der Hardware, kein bestimmtes PC-Programm nötig.
- Zusammen mit dem Live-Link kann D11 Link die Rate selbst anheben (`R BR <Rate>`).
  Etwa 5 Sekunden ohne gültiges Telegramm: zurück zur Rate aus KONFIG I/O. Dafür
  genügen die beiden NSI-EPROMs.
- Behebt nebenbei einen Fehler der Original-Firmware: Beim Senden ohne LSV2 (KD7,
  Auslesen) ging selten ein falsches Zeichen hinaus, bei schneller Leitung öfter.
- **Neu in 0.9 (nur NSI A, B):** Solange die NSI das Bedienpult bedient, werden Zeichen vom PC nur
  noch zwischengespeichert. Mit älteren Ständen und Live-Link war bei 57600 Baud die Zeit dafür knapp: Bei etwas
  langsamerer NSI gab es im Emulator auch ohne Störung Wiederholungen am Bedienpult, bei deutlich langsamerer Meldung 4119
  „Kommunikation mit Bedienpult gestört“. Ob das die Meldung an der Maschine erklärt, ist noch nicht geprüft. Mit älteren
  Ständen hilft im Emulator eine Rate bis 19200 Baud, auch in D11 Link. Seit 0.8 halten auch Störzeichen auf dem Kabel das Bedienpult nicht mehr auf.
- Neu in 0.7 (nur NSI A, B): Während die NSI das Bedienpult bedient, sendet sie nicht zum PC. Im Emulator kam beim
  Auslesen mit 57600 Baud ein Zeichen zum Bedienpult zu spät, der Austausch musste wiederholt werden; auf einer langsamer
  laufenden Karte brach die Übertragung ab. Ob das Meldung 4119 an der Maschine erklärt, ist noch nicht geprüft.
- Neu in 0.4: Riss bei erhöhter Rate die Leitung mitten in einer Übertragung ab, antwortete
  die Steuerung danach auf jede Anfrage mit der Antwort auf die vorige. Bitte 0.2 und 0.3
  ersetzen.
- Neu in 0.3: Bei 57600 Baud konnte eine Übertragung mit Meldung 4119 „Kommunikation
  mit Bedienpult gestört“ abbrechen (im Emulator gesehen). Der Interrupt der
  Schnittstelle ließ dem Bedienpult zu wenig Zeit; gewöhnliche Zeichen nehmen jetzt
  einen kurzen Weg. Version 0.2 bitte ersetzen.
- Vor dem Rückbau auf Original-EPROMs in KONFIG I/O wieder höchstens 19200 wählen.
- NSI: Code ab 0x9E200, Einsprünge 0x90364, 0x85908, 0x94F08, 0x94AD4, 0x9441A, 0x94E20, 0x95298, 0x925BA
  (mit Live-Link auch 0x85A56), neue Prüfsumme im ROM-Kopf. NPP: nur die Tabellen und
  Texte der Seite KONFIG I/O, die ROM-Summe bleibt gleich.
- An einer Maschine geprüft (7.07): 57600 Baud in KONFIG I/O, 70 min ohne Fehler. 115200 Baud gehen nicht (Zeichenverlust im Emulator).

Analyse und Nachweise: Repository *Deckel-Dialog-11-Reverse-Engineering*,
`docs/PC_LIVE_LINK_PROTOCOL.md`.

### Seiten im Info-Menü
Taste **Info**, dann blättert **Softkey 5** („Zusatz-anzeige“) von Seite zu Seite. **Softkey 8** ist die
Funktion der Seite. Das gilt für Fehlerschreiber, Meldungsspeicher, Fortschrittsanzeige, Werkzeug-Standzeit und
Versionsanzeige. Die Texte der Mods folgen der Sprache der Steuerung (Deutsch oder Englisch). Regeltoleranz, Endschalter und Verriegelungen werden von keinem Mod geändert.

### Bildschirmschoner
Nach 10 Minuten ohne Taste, Bewegung, Meldung oder laufendes
Programm wird die Röhre dunkel. Ein kleiner Ausschnitt des Bildes wandert alle 15 s.
Taste, Maschinentaste, Bewegung oder Meldung holt das Bild zurück. Die Taste wirkt dabei
wie sonst auch; zum Wecken am besten einen Softkey nehmen. Auf 7.07 wecken Tasten nicht,
die im gewählten Bild ohnehin nichts bewirken.

### Fehlerschreiber
Zeichnet alle 20 ms Position und Schleppfehler auf. Bei den Meldungen
7101 bis 7106, 7205 und 7206 bleiben die 3 s davor und 1 s danach gespeichert, mit Programm
und Satz. Die Seite zeigt Tabelle und Kurve. Softkey 8 wechselt zwischen der Störung und den
laufenden Werten mit Spitzenwert.

### Meldungsspeicher
Die letzten 20 Meldungen mit Zeit seit dem Einschalten, Programm und Satz.
Eine wiederholte Meldung steht einmal da, mit Anzahl.

### Rechnen im Eingabefeld
Rechnung eintippen, dann `=`. `X12.5+3/2=` wird zu `X14`.
Mit `+ - * /` und Klammern, Punkt vor Strich, Ergebnis mit 3 Nachkommastellen. Bei
Q-Parametern und ungültigen Rechnungen bleibt das `=` ein normales Zeichen.

### Fortschrittsanzeige
Eine Zeile im Programmlauf mit Anteil und Laufzeit. Beim ersten
Lauf folgt der Anteil der Stelle im Programmtext, ab dem zweiten der gemerkten Laufzeit,
dann auch mit Restzeit.

### Werkzeug-Standzeit
Zählt die Zeit im Vorschub (nur im Programmlauf: ohne Eilgang, „Test komplett“ und Handeingabe) je Werkzeug. Auf der Seite mit
Cursor auf/ab das Werkzeug wählen, Zahl und Enter setzen die Grenze in Minuten, Softkey 8
setzt die Zeit nach dem Wechsel auf 0.

### Versionsanzeige
Zeigt je Karte die Mods mit Version und Stand (siehe
[Versionen und Beschriftung](#versionen-und-beschriftung)). Jede Karte liest das aus ihren
eigenen EPROMs. Es steht dort also, was wirklich steckt. Die NSI meldet sich nur, wenn ihre EPROMs aus einem
Paket mit Live-Link oder Baudrate und Versionsanzeige sind, sonst steht dort „ohne Angabe“.

### Programmlauf mit Folgesätzen
Anderes Bild für den Programmlauf. Istwert und Restweg stehen kompakt
oben, darunter der letzte Satz, der laufende Satz farbig (bis 3 Zeilen) und so viele Folgesätze, wie
passen (3 Achsen: 6). Der Sollwert entfällt, er steht im Satz. Im Unterprogramm stehen dort dessen Sätze.
Beim Nachladen sind nur die Sätze zu sehen, die schon im Speicher sind. Der Mod ändert nur das Bild und
liest den Programmspeicher nur. Handbetrieb, Anwahl und Grafik sehen aus wie vorher.

### Eigene geführte Zyklen
Sechs weitere Dialoge in der geführten Programmierung nach Art der originalen: Programmieren (31, 32 oder 33), Taste
**Dia**, zweite Seite, Softkey **Eigene Zyklen**. Gelbe Werte sind nötig, grüne dürfen leer bleiben. **Abschluss** schreibt
die Werte als `P901 = …` und den Aufruf `%%901` bis `%%906` ins Programm.

| Zyklus | Makro | Position vor dem Aufruf |
|---|---|---|
| Planfräsen | %%901 | Ecke der Fläche, die Vorzeichen von LI und BI geben die Richtung |
| Rechteckzapfen | %%902 | Mitte |
| Langloch | %%903 | Mitte |
| Bohrung fräsen (Helix) | %%904 | Mitte |
| Lochrahmen | %%905 | Mitte |
| Rechteck fasen | %%906 | Mitte |

- Die Dialoge brauchen die sechs Makros `%%901` bis `%%906`. Fehlen welche, tippt Softkey 8 „Makros anlegen“ in der
  Liste sie am Pult ein; das dauert etwa 6 Minuten, jede Taste bricht ab. Ein eigenes Makro mit so einer Nummer
  wird nicht überschrieben, vorher umbenennen. Nach einem Abbruch das halbe Makro („anders“) löschen und neu anlegen.
- Steht in der Eingabezeile eine neue Satznummer (neues Programm, Programmende), werden die Sätze angehängt. In einem
  vorhandenen Programm werden sie vor dem markierten Satz eingefügt, ohne Satznummer; überschrieben wird nichts.
  Den Satz wählen Shift + Cursor. Ist in der Zeile schon etwas getippt, öffnet sich nichts.
- Neu in 0.2: In vorhandenen Programmen blieb der Softkey ohne Wirkung.
- Die Makros benutzen P901 bis P940, arbeiten in der Ebene G17 in mm und fahren ohne Radiuskorrektur: D ist der
  Durchmesser des Fräsers. Werkzeug, Spindel und Kühlmittel stehen vorher im Programm.
- Jedes Programm zuerst in der Grafik oder über dem Werkstück probieren.

## Sicherheit
Experimentell. An einer Maschine geprüft ist nur, was oben so angegeben ist. Original-EPROMs aufbewahren und
Parameter sichern. Probieren nur mit fachkundiger Person und mit gesicherter Maschine
(keine Bewegung, keine Spindel). Keine Umgehung von Schutzeinrichtungen.

## Entwicklung
- `mods.js` – Kern (Erkennung, Patches, ZIP), läuft im Browser und in Node.
- `i18n.js` – alle Texte der Seite auf Deutsch und Englisch.
- `payloads.js` – erzeugt von `tools/build_payloads.py`: eigener Code von
  Live-Link und Baudratenerweiterung.
- Test gegen die geprüften Referenz-Builds (Firmware nötig, nicht im Repo):
  `D11_ZIP=EPROM_Original.zip D11_TAP=maschine.TAP node tests/test_mods.js`

## Lizenz
[MIT](LICENSE) © 2026 Zendonir – gilt für den Code in diesem Repository. Sie gilt nicht
für die Original-Firmware der Steuerung, die nicht Teil dieses Repositorys ist. Mit
diesem Werkzeug erzeugte EPROM-Abbilder enthalten diesen fremden Code und sind nur für
den eigenen Gebrauch mit der eigenen Firmware bestimmt.
