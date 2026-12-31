# Deckel Dialog 11 – Firmware Modder

🌐 **English** | [Deutsch](README.de.md)

Interactive page: **https://zendonir.github.io/Deckel-Dialog-11-Firmware-Mod/**

1. Select the mods with the checkboxes.
2. For **Parameter hardcoding**, upload the parameter file in its own field next to it.
   Any format works (TAP, PAR export, text list with M numbers). The page checks by
   content that it is a parameter file. The machine values apply to every firmware
   version (same M numbers), so the target version follows the uploaded firmware, not
   the parameter file; it can also be chosen at the mod (7.07 or 4.274B). Parameters
   missing in the file are kept from the original firmware and are listed in the README.
3. Upload all original EPROM images, one by one or as a ZIP. The page takes only the
   ones it needs and names only what is still missing (with a fixed target firmware it
   shows the list of needed chips).
   **File names do not matter**: every file is recognised by its content (SHA-256).
4. Optional: choose a **target EPROM** if you burn a bigger type (NPP original
   27C010, NSI original 27C512). The file then holds the content 2×, 4× or 8× in a row,
   so the extra address lines do not matter. Set the type in the programmer and burn
   the whole file. 32-pin types in 28-pin sockets need an adapter.
5. *Start* – the finished package is downloaded (modified EPROMs, a README with chip,
   socket and checksums, and the PC client if needed).

The page is available in English and German (switch at the top right). On the first
visit it follows the browser language, after that it remembers your choice. The texts
are in `i18n.js`.

Everything runs locally in the browser. Nothing is uploaded. This repository contains
**no firmware**, only checksums of the originals and our own payloads.

## Mods

🟢 runs on a machine · 🟡 not confirmed there yet, may cause trouble

| Mod | Firmware | Changes | Checked |
|---|---|---|---|
| Parameter hardcoding, version 0.2 | 7.07 | NPP-04 chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 tested on a machine (7.07) |
| Parameter hardcoding, version 0.2 | 4.274B | NPP chips A, B, C, D | 🟡 in the emulator |
| 3D probe: probing menu with zero, centre and rotation, version 0.7 (beta) | 7.07 | NPP-04 chips I, K, L, M (IC78, IC79, IC77, IC80), NGE-01 chips G, H (IC17, IC18) | 🟢 runs on a machine (7.07), function tested in the emulator only |
| 3D probe, version 0.7 (beta) | 4.274B | NPP chips A, B, C, D, NGE chips G, H | 🟡 in the emulator |
| Live link: PC connection with D11 Link, version 0.21 (beta) | NSI 7.07 | NSI-02 chips A, B (IC51, IC52) | 🟢 tested on a machine (7.07) |
| Live link, version 0.21 (beta) | 4.274B | NSI chips A, B | 🟡 in the emulator |
| Baud rate extension: 38400 and 57600 baud, version 0.9 (beta) | 7.07 | NPP-04 chips E, F, G, H (IC68, IC67, IC65, IC66), NSI-02 chips A, B (IC51, IC52) | 🟢 tested on a machine (7.07) |
| Baud rate extension, version 0.9 (beta) | 4.274B | NPP chips N, O, P, Q, NSI chips A, B | 🟡 in the emulator |
| Screen saver, version 0.4 (beta) | 7.07 | NGE-01 chips G, H (IC17, IC18) | 🟢 started on a machine (7.07), function tested in the emulator only |
| Screen saver, version 0.4 (beta) | 4.274B | NGE chips G, H | 🟡 in the emulator |
| Fault recorder, version 0.4 (beta) | 7.07 | NGE-01 chips G, H (IC17, IC18), NPP-04 chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 started on a machine (7.07), function tested in the emulator only |
| Fault recorder, version 0.4 (beta) | 4.274B | NGE chips G, H, NPP chips A, B, C, D | 🟡 in the emulator |
| Message log, version 0.4 (beta) | 7.07 | NGE-01 chips G, H (IC17, IC18), NPP-04 chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 started on a machine (7.07), function tested in the emulator only |
| Message log, version 0.4 (beta) | 4.274B | NGE chips G, H, NPP chips A, B, C, D | 🟡 in the emulator |
| Calculate in the input field, version 0.2 (beta) | 7.07 | NPP-04 chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 started on a machine (7.07), function tested in the emulator only |
| Calculate in the input field, version 0.2 (beta) | 4.274B | NPP chips A, B, C, D | 🟡 in the emulator |
| Progress display, version 0.4 (beta) | 7.07 | NGE-01 chips G, H (IC17, IC18), NPP-04 chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 started on a machine (7.07), function tested in the emulator only |
| Progress display, version 0.4 (beta) | 4.274B | NGE chips G, H, NPP chips A, B, C, D | 🟡 in the emulator |
| Tool life, version 0.4 (beta) | 7.07 | NGE-01 chips G, H (IC17, IC18), NPP-04 chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 started on a machine (7.07), function tested in the emulator only |
| Tool life, version 0.4 (beta) | 4.274B | NGE chips G, H, NPP chips A, B, C, D | 🟡 in the emulator |
| Version display, version 0.5 (beta) | 7.07 | NGE-01 chips G, H (IC17, IC18), NPP-04 chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟢 started on a machine (7.07), function tested in the emulator only |
| Version display, version 0.5 (beta) | 4.274B | NGE chips G, H, NPP chips A, B, C, D | 🟡 in the emulator |
| Program run with next blocks, version 0.3 (beta) | 7.07 | NGE-01 chips G, H (IC17, IC18) | 🟢 started on a machine (7.07), function tested in the emulator only |
| Program run with next blocks, version 0.3 (beta) | 4.274B | NGE chips G, H | 🟡 in the emulator |
| Own guided cycles, version 0.2 (beta) | 7.07 | NGE-01 chips G, H (IC17, IC18), NPP-04 chips I, K, L, M (IC78, IC79, IC77, IC80) | 🟡 version 0.1 started on a machine (7.07), 0.2 tested in the emulator only |

Every mod works alone and in any mix with the others. If several mods change the
same EPROM, the file holds all selected changes.

All mods exist for 7.07 and 4.274B. The page recognises the version from your EPROMs.
Addresses named below are those of 7.07. The control does not report its free
program memory with 4.274B: D11 Link cannot say beforehand there that a program is too large.

### Versions and labels
Each mod has its own version number for each firmware version. It is shown on the page, in the README of the
package and in the EPROMs, and goes up with every change of the contents.

In addition each group of EPROMs on a board gets an **identification** of 4 characters, for example
`NPP I K L M  B2B4`. It is calculated from the contents: same contents, same identification. So a label
with chip and identification (`NPP K  B2B4`) is enough for each EPROM.

- All EPROMs of a group must carry the same identification.
- If a group has the same identification in a newer package, there is no need to burn it again.
- Other machine parameters give another identification, too.

The package holds the list in its README, `P-touch_12mm.lbx` and `P-touch_9mm.lbx` for P-touch Editor (made for the PT-P750W, one sheet per EPROM, 27C512 34 mm long, 27C010 and larger 39 mm; the dot on the left goes to the notch of the EPROM), `Labels_12mm.html` and `Labels_9mm.html` (per tape width, one label per page; 9 mm without socket, sum and date) and
`Labels.csv` (database for P-touch Editor) for a label printer, and the sum of each file to compare
with the programmer. Identification and mods are also readable text in every changed EPROM (search for
`D11-MOD`), except NPP E, F, G, H of 7.07, which have no free space. An EPROM read back can be uploaded to
the page: it names chip, identification and mods. Packages from before 2026-12-29 do not have this.

### Parameter hardcoding (KDEPR)
- At start-up with an **empty CMOS**, the NPP reads every missing machine parameter
  from the ROM set KDEPR. The original holds zeros there. The mod puts your values in.
- With a valid CMOS, the NPP does not read the ROM set. The CMOS stays unchanged
  (7.07 in the emulator: byte-identical to the original firmware).
- Both versions have the same structure: set 2 "KDEPR" with a block list and the
  record format length, 02, MP, value, flag. The page finds KDEPR by its name, not
  by fixed addresses.
- The NPP ROM test (byte sum per module) stays valid: the difference is compensated
  in unused 0xFF bytes of the same bank.
  - 7.07: module 0x420–0x17FFFF, target 0x605F.
  - 4.274B: bank 0, module 0x420–0x7FFFF, target 0xB280.
- Identity texts M65000, M65033–M65037 and compensation tables (e.g. M03999) have
  another length than in the ROM. The page rebuilds the affected blocks (flag 00), puts
  them into the free 0xFF area of the same bank and moves the block pointer in the
  KDEPR list. 7.07 in the emulator: export after a blank CMOS = original export.
- Version texts (M65002–M65031) belong to the firmware and are not grown.
- Tested on the machine (7.07, 2026-12-21): after the CMOS was cleared the export
  equals the original export, texts and compensation table included.
- Value encoding: signed integer in 1, 2 or 4 bytes. Decimal values are stored ×1000
  as 32 bits, axis letters as one ASCII byte.

### 3D probe: probing menu with zero, centre and rotation (beta)
- For a mechanical 3D probe with dial gauge (dial at 0 = spindle axis on the edge).
- Manual mode (BA 1): softkey 4 "Antasten 3D-Taster" opens its own softkey line:

  | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
  |---|---|---|---|---|---|---|---|
  | X Null | Y Null | Z Null | Mitte 2 Punkte | Kreis 3 Punkte | Rotation 2 Punkte | Rotation loeschen | zurueck |

- Every function ends in an ordinary Preset input that the mod types for you
  (Preset, letters and digits, Enter, Preset). The original firmware stores and
  applies the values; the motion code is not patched.
- X/Y/Z Null: the axis becomes 0 at the current position (`X0`).
- Mitte: probe both sides (key at each point). The axis with the largest change
  gets its zero in the middle.
- Kreis: probe 3 points of a bore or boss. Both axes of the plane get their zero
  in the centre; the softkey shows the diameter through the probed points
  (stylus centre: add the stylus diameter for a bore).
- New (2026-12-26): centre and diameter of the circle are rounded. Before, they were cut off:
  the diameter was up to 0.005 mm too small, 0.002 mm on average.
- Rotation: probe 2 points along an edge. Vertical spindle: edge in XY; horizontal
  spindle: edge in ZX (chosen from the larger of the Y and Z changes). The angle
  goes into the Preset as `W` (0.001 degree). The original firmware turns the
  program coordinates about the Preset zero, in the plane of the program:
  G17 XY, G18 ZX (emulator: Preset W30, `G0 X10` ends at X 8.660 Y 5.000; with
  G18 at X 8.660 Z -5.000; Satzfahren as well). Jogging and the position display
  stay on the machine axes. The softkey shows the active W.
- Null and Mitte with an active rotation: the zero point moves along the rotated
  axis until the probed point lies on the rotated zero line. Both axes of the plane
  change, and the display (machine axes) then usually does not show 0.000. The
  softkey says "X Null Rot. XY" and so on.
- Exact corner of a skewed part: 1. Rotation on one edge, 2. Null on that edge,
  3. Null on the other edge. A zero probed before the rotation has to be probed again.
- Between the points of a measurement move with the axis keys and keep the menu
  open: "zurueck", Satzfahren or a mode change discards the measurement.
- Rotation loeschen: `W0`. Points closer than 1 mm: "zu kurz", nothing is typed.
- NPP: code in the key intake (0x1050A6 → 0x168000), checksum filler at
  0x16F000. NGE: the new softkey texts come from a hook on the text lookup of
  the softkey bar (0x10530C → 0x118000), checksum filler at 0x11C000.
  No overlap with parameter hardcoding; both can be selected together.
- Runs on a machine, the probing itself is not tested there yet. First try Preset `W30` by hand and a short
  program in the air.

### Live link: PC connection with D11 Link (beta)
- From power-on the control answers a PC on the serial port, nothing has to be
  started at the machine. Protocol: the LSV2 procedure (DIN 66019) and the DNC
  telegrams of the original firmware, plus a few new read telegrams:

  | Telegram | Answer |
  |---|---|
  | `R VR` | version and free program memory |
  | `R PO`, `R PM`, `R ZP` | position (workpiece, machine), active zero point and W |
  | `R ST`, `R BL` | mode, program, block, state, F, S, overrides, tool; text of the block |
  | `R AL` | message code |

- Programs, tool table and zero point memory can be read and written without
  selecting DNC extern. Writing and deleting are refused while a program runs or
  is interrupted. Drip feed is started at the control as before.
- Needs the PC program D11 Link (Windows). Download on the
  page or in `download/`, as a setup (as a Windows service if you like) or as a ZIP
  without installation, in English or German. One button backs up all programs,
  macros, tools and zero points.
- Messages as text: the page makes the file `messages.tsv` in the browser from your
  NGE EPROMs P and Q (7.07: IC09P, IC10Q). It contains firmware text, so it is not in the
  download; please do not pass it on.
- If the PC fails during a drip feed, the program runs to the end of the loaded
  part and stops there, as with the original firmware (message 8103, the
  programmed spindle state stays).
- Since 0.15 a job started at the panel (reading in, drip feed, reading out) is no
  longer lost when the PC is just asking. That happened with 0.14, above all beyond
  19200 baud; the operator had to cancel and start again.
- Fixed in 0.16: if a job was started at the panel at the very moment a question of the
  PC was coming in, the NSI board could halt with message 4114 “Hardware-Fehler auf
  NSI” (very rare, seen in the emulator with 0.15; the versions before have the same
  weak spot). After that the PC got no answer any more. Please replace 0.15 and older.
- **New in 0.21:** after message 4119 "Kommunikation mit Bedienpult gestört" the control
  sets up its serial ports anew; after that it sometimes no longer answered the PC until it was switched off. Now the PC
  line comes back without a restart, at the rate of KONFIG I/O. The drives stay off after 4119 until the operator
  switches them on again. New read-only query: repeats and break-offs on the line to the operator panel; D11 Link
  0.19.13 writes them into its log.
- **Fixed in live link 0.20, baud rate 0.5 and screen saver to tool life 0.3 (version display 0.2) – please replace older ones:**
  the mods on NGE and NSI kept their data in a range that the boards do not have as RAM or that the firmware never
  tests. On a machine the screen stayed dark with the NGE EPROMs, and the NSI EPROMs led to message 4114
  "Hardware-Fehler auf NSI". The emulator had too much RAM and did not show it. Only the EPROMs of NGE and NSI are concerned.
- Fixed in 0.19: depending on what happened to be in the RAM at power-on, there could be no connection
  until a job was started once at the control (e.g. "DNC extern").
- New in 0.18: a program that is halted at `M0` can no longer be deleted or overwritten from the PC
  (up to 0.17 only D11 Link prevented that), and after a program was broken off at the control
  sending and deleting work again at once. The mod also remembers the last message of the control, so
  D11 Link (0.19.10) can tell when a program read in at the panel was not taken over (8202) or has a
  wrong checksum (8102). On 4.274B the selected program can no longer be deleted or replaced from the
  PC (as on 7.07): the next NC start would still have driven the old blocks. Select another program
  first. Please replace 0.17 on 4.274B.
- New in 0.17: two read-only questions, the following error of the axes (now and largest) and the
  softkey texts of the 3D probe menu. D11 Link 0.19 shows them as axis monitor and measuring record.
  Fixed: the speed S on the PC was only right with S in the first block of the program; now it is
  the S of the control's own screen (gear step).
- Code at 0x9F000, hooks at 0x85A56, 0x80D32, 0x80D0E, 0x86F70, 0x8F392, 0x83552,
  since 0.15 also 0x80CB0, 0x80CD8, 0x94B36, 0x94B5E, 0x8EBA2, 0x8E4D4, 0x8EE58,
  0x8F8E6, since 0.16 also 0x8EC98, 0x9279E, 0x935EA, since 0.17 also 0x85914, 0x8E7E8, new checksum in the ROM header. The two EPROM images are identical to the verified
  build of `emulator/d11/nsi_livelink.py`.
- Tested on a machine (7.07): 70 min at 57600 baud, 57 min of them program run, almost 100,000 requests, all
  answered. Drip feed and full backup are not tested there yet. Read first, then send a small test program,
  drip feed last.

### D11 Link (PC program)
Windows 64 bit, in English or German. Try it without a machine: `d11-live.exe --demo`.

- **Setup:** start menu and browser shortcut, as a Windows service if you like (starts with
  Windows, no window, no user logged on), and with the data of a previous version. Needs
  administrator rights. Tested under Wine, not yet on a real Windows PC.
- **ZIP:** unpack and start `d11-live.exe`.
- Not signed: Windows may warn at the first start; compare the checksum first.
- Goes with the mods 0.14 to 0.21; with 0.13 without machine parameters (KD7 stops there). The axis
  monitor and the 3D probe details need mod 0.17 or later. Machine parameters also work with the original
  EPROMs.

| Version | New |
|---|---|
| 0.19.16 | Programs with a comment: enter it when loading or editing (up to 32 characters), own column in the list, shown afterwards in the directory of the control as well (emulator) |
| 0.19.15 | Tools and zero points: the name is recognised as well when it stands before the values at the control. Up to 0.19.14 the values ended up in the name and would have been lost when sending |
| 0.19.14 | Tool table with all fields of the control (R, L, FE, FEU, FZ, FZU, S, X, Y, Z, RV, mm/inch, name); a word the control does not know is refused before sending, it would empty the tool without a message. Names over 72 characters and words over 16 characters are refused as well. Less load: pause between two rounds of questions (1 s, can be set), axis monitor can be switched off (emulator) |
| 0.19.13 | With live link 0.21: faults of the line to the operator panel are in the log ("Line to the operator panel: …") (emulator) |
| 0.19.12 | Running time after a reload that began before the PC had identified itself to the control just switched on (no live data then): counted from the first reloaded block and shown as "more than …", before it was far too short (emulator) |
| 0.19.11 | Control set to inch: programs from the builder start with `G71` (mm), tools marked `I/M:I` keep 5 decimals and take over the length in inch, the circle diameter of the measuring record stays in mm. Clearer texts when a transfer ends after a line fault and at the end of a block (emulator) |
| 0.19.10 | With live link 0.18: the log tells after reading in at the panel (DNC lokal) when the control did not take the program over (message 8202) or the checksum is wrong (8102). Delete messages at the control: 7.07 shows an old one again after each input, the log then names both possibilities. Clearer text when deleting is refused (emulator, 7.07 and 4.274B) |
| 0.19.9 | Reading in with DNC lokal: note that message 8102 on the control means a damaged program (delete it there, transfer again) |
| 0.19.8 | A lost end-of-transmission character is sent again: the control waited for it, and reading or sending broke off (emulator, 7.07 and 4.274B) |
| 0.19.7 | Reading on a disturbed line: incomplete blocks are asked for again (4.274B waited for good), and an output that the control gives up is read again (emulator) |
| 0.19.6 | Transfers survive single lost or changed characters on the line: missing pauses and repeated acknowledgements added, for the original firmware 7.07 and 4.274B and for the mod (emulator). A control left waiting by an interrupted transfer works again without switching it off |
| 0.19.5 | Fixes a data loss with the original firmware: sending zero points deleted the zero point memory of the control and could not write it again. Refused beforehand now. Checked with 4.274B in the emulator |
| 0.19.4 | Preview and restart checked against the original firmware in the emulator and corrected: turned zero point with a change of plane, mirror, `G59`, arcs with `R`, levels of cycles, zero point turned at the machine. Warns where the control would stop. A program halted at the machine is protected against overwriting and deleting. Drip feed: shorter pause, repeating block numbers, button to end it |
| 0.19.3 | Drip feed: the lead now counts only what the control can machine for certain. If the machine is faster than the line, D11 Link warns ahead; if the control stopped without a message, it points out NC start. Going on after an interruption: exact corner at the entry with `G64` |
| 0.19.2 | Finishing passes and threads made from elements run through with `G64`: no stop in the middle of the finished wall. The preview points out programs of many short blocks without `G64`. Going on after an interruption keeps `G60`/`G64`. History and CSV: times of summer entries were one hour off in winter. Parameter comparison: numbers that stand on several lines are all compared |
| 0.19.1 | **please replace 0.19.0.** Going on after an interruption: tool offsets `*n`, the speed after a tool change, G54 and subprograms are handled correctly or refused. Thread milling no longer moves below the thread depth. The history survives switching off in the middle of a program. Tools with a sub number (`TT1*2`) |
| 0.19.0 | axis monitor (following error cold and warm), measuring record, programs from elements, going on after an interruption, taking over the tool length and the active zero point |
| 0.18.8 | also asks again when the control loses a delete request |
| 0.18.7 | warns when sending broke off and perhaps only a part is at the control |
| 0.18.6 | reading in at the panel: points to message 8202 when the program is already there |
| 0.18.5 | stays at the raised baud rate when the DNC page is opened at the control |
| 0.18.4 | asks again when the control loses a request; waiting jobs are kept |
| 0.18.3 | finds the control again sooner after a break |
| 0.18.2 | an upload that breaks off is no longer stored as half a program; settings survive a power failure |
| 0.18 | setup and Windows service |
| 0.17 | 38400 and 57600 baud as fixed rate |
| 0.16 | raises the baud rate itself, with a baud rate test |
| 0.15 | read and write machine parameters in KD mode (KD7 “MP Transfer”) |

### Baud rate extension
- 38400 and 57600 baud can be chosen on the page KONFIG I/O, per device, on channel
  1 and 2. Order there: … 4800, 9600, 19200, 38400, 57600
  (up to 0.5, 38400 came before 9600). The previous rates stay.
  No change to the hardware, no particular PC program needed.
- Together with the live link, D11 Link can raise the rate itself (`R BR <rate>`).
  About 5 seconds without a valid telegram: back to the rate of KONFIG I/O. The two
  NSI EPROMs are enough for that.
- Also fixes an error of the original firmware: when sending without LSV2 (KD7,
  output), a wrong character went out now and then, more often on a fast line.
- **New in 0.9 (NSI A, B only):** while the NSI serves the operator panel, characters from the
  PC are only kept for later. With older versions and the live link the time was short at 57600 baud: with a slightly
  slower NSI the panel had to repeat in the emulator even without any disturbance, with a much slower one message 4119
  "Kommunikation mit Bedienpult gestört" came. Whether this explains the message on the machine is not yet tested. With older versions a rate up to 19200 baud helps in the
  emulator, in D11 Link as well. Since 0.8 noise on the cable does not hold up the operator panel either.
- New in 0.7 (NSI A, B only): the NSI does not send to the PC while it serves the operator panel. In the emulator a
  character to the panel came too late during output at 57600 baud and the exchange had to be repeated; on a board
  running slower the transfer broke off. Whether this explains message 4119 on the machine is not yet tested.
- New in 0.4: when the line broke in the middle of a transfer at a raised rate,
  the control then answered every request with the answer to the one before.
  Please replace 0.2 and 0.3.
- New in 0.3: at 57600 baud a transfer could break off with message 4119
  “Kommunikation mit Bedienpult gestört” (seen in the emulator). The interrupt of the
  serial port left too little time for the operator panel; plain characters now take a
  short way. Please replace version 0.2.
- Before going back to original EPROMs, choose 19200 or less in KONFIG I/O again.
- NSI: code at 0x9E200, hooks at 0x90364, 0x85908, 0x94F08, 0x94AD4, 0x9441A, 0x94E20, 0x95298, 0x925BA
  (with the live link also 0x85A56), new checksum in the ROM header. NPP: only the tables and
  texts of the page KONFIG I/O, the ROM sum stays the same.
- Tested on a machine (7.07): 57600 baud in KONFIG I/O, 70 min without an error. 115200 baud is not possible (characters lost in the emulator).

Analysis and evidence: repository *Deckel-Dialog-11-Reverse-Engineering*,
`docs/PC_LIVE_LINK_PROTOCOL.md`.

### Pages in the Info menu
Key **Info**, then **softkey 5** ("Zusatz-anzeige") goes from page to page. **Softkey 8** is the function of
the page. This holds for fault recorder, message log, progress display, tool life and version display. The texts of the
mods follow the language of the control (German or English). No mod changes the following error limit, limit switches or interlocks.

### Screen saver
After 10 minutes without a key, movement, message or running program the
tube goes dark. A small part of the picture wanders every 15 s. A key, machine key, movement
or message brings the picture back. The key also does what it always does; a softkey is the best
one to wake it. On 7.07, keys that do nothing in the chosen picture do not wake it.

### Fault recorder
Records position and following error every 20 ms. With messages 7101 to
7106, 7205 and 7206 the 3 s before and 1 s after stay stored, with program and block. The page
shows a table and a curve. Softkey 8 changes between the fault and the running values with peak.

### Message log
The last 20 messages with the time since power-on, program and block. A repeated
message is listed once, with the count.

### Calculate in the input field
Type the sum, then `=`. `X12.5+3/2=` becomes `X14`.
With `+ - * /` and brackets, result with 3 decimals. With Q parameters and invalid sums the
`=` stays an ordinary character.

### Progress display
One line while a program runs, with share and running time. In the first run
the share follows the place in the program text, from the second on the remembered running time,
then also with the time left.

### Tool life
Counts the time at feed (program run only: without rapid, "Test komplett" and manual input) for each tool. On the page, cursor up/down
chooses the tool, a number and Enter set the limit in minutes, softkey 8 sets the time to 0
after a change.

### Version display
Shows for each board the mods with version and identification (see
[Versions and labels](#versions-and-labels)). Each board reads this from its own EPROMs, so the page
shows what is really plugged in. The NSI only answers with EPROMs from a package that has the live link or the
baud rates together with the version display, otherwise the line says "ohne Angabe".

### Program run with next blocks
Another picture for the program run. Actual value and distance to go
stand compact at the top, below them the last block, the running block in colour (up to 3 lines) and as
many next blocks as fit (3 axes: 6). The set value is left out, it stands in the block. In a subprogram the
blocks of the subprogram are shown. With drip feed only the blocks already in the memory can be shown. The
mod only changes the picture and reads the program memory. Hand mode, selection and graphics look as before.

### Own guided cycles
Six more dialogs in guided programming, in the manner of the original ones: programming (31, 32 or 33), key **Dia**,
second page, softkey **Own cycles**. Yellow values are needed, green ones may stay empty. **Finish** writes the values
as `P901 = …` and the call `%%901` to `%%906` into the program.

| Cycle | Macro | Position before the call |
|---|---|---|
| Face milling | %%901 | corner of the face, the signs of LI and BI give the direction |
| Rectangular boss | %%902 | centre |
| Slot | %%903 | centre |
| Bore milling (helix) | %%904 | centre |
| Frame of holes | %%905 | centre |
| Rectangle chamfer | %%906 | centre |

- The dialogs need the six macros `%%901` to `%%906`. When some are missing, softkey 8 "Create macros" on the list
  types them at the panel; this takes about 6 minutes, any key stops it. A macro of your own with such a number
  is not overwritten, rename it before. After a stop delete the half macro ("differs") and create it again.
- With a new block number in the input line (new program, end of the program) the blocks are appended. In an existing
  program they are inserted before the marked block, without block numbers; nothing is overwritten. Shift + cursor
  chooses the block. When something is typed in the line already, nothing opens.
- New in 0.2: in existing programs the softkey had no effect.
- The macros use P901 to P940, work in the plane G17 in mm and move without radius compensation: D is the diameter of the
  cutter. The tool, spindle and coolant are programmed before.
- Try each program in the graphics or above the workpiece first.

## Safety
Experimental. Tested on a machine is only what is marked so above. Keep the original EPROMs and back up the
parameters. Try it only with a qualified person and a secured machine (no motion,
no spindle). No bypassing of safety devices.

## Development
- `mods.js` – core (recognition, patches, ZIP), runs in the browser and in Node.
- `i18n.js` – all page texts in English and German.
- `payloads.js` – generated by `tools/build_payloads.py`: our own code of
  the live link and the baud rate extension.
- Test against the verified reference builds (needs firmware, not in the repository):
  `D11_ZIP=EPROM_Original.zip D11_TAP=machine.TAP node tests/test_mods.js`

## License
[MIT](LICENSE) © 2026 Zendonir – applies to the code in this repository. It does not
cover the original control firmware, which is not part of this repository. EPROM
images built with this tool contain that third-party code and are meant only for
your own use with your own firmware.
