# Rahul’s PDK studio · V15

## Start with the SKY130 exercise

Open the parent folder's index.html in your browser and select **PDK studio**. No installation is needed. All five training sets are synthetic. Their names identify familiar learning tracks. The dimensions, cells, timing data, stream numbers and layouts are fictional. Never use these files for fabrication or as replacement process files.

1. Choose **SKY130 → Faulty → Layer map**. M1 drawing changed from 21/0 to 21/1. The sample layout still uses 21/0. M1 pin text uses 21/5 and has a different purpose.
2. Open **Files & diff → tech/layers.csv → Edit copy**. Change the M1 drawing row back to M1,drawing,21,0. Choose **Apply & recheck**. The mapping errors should disappear, leaving a Liberty pin mismatch.
3. Open that finding. In lib/cells_ss.lib change the inverter's pin (AX) to pin (A). Apply the edit. All nine groups should now pass. Export the report. Use the save icon on each edited file to keep a copy.
4. **Corrected** shows an independent example solution. Return to **Faulty** to continue your draft. **Restore original** in the editor discards that file's draft. Reloading the page clears all in-memory edits and local selections.
5. Open **Regression → Run all five**. The suite always tests the supplied, unmodified releases. A red faulty result is intentional. A green suite means the baseline and correction passed and the expected faults were detected.

## What to investigate in each case

| Practice folder | Initial evidence | Corrective exercise |
| --- | --- | --- |
| sky130 | Unmapped drawing pair and one renamed pin | Align the stream map and the slow timing view with the original interfaces. |
| gf180mcu | Supply order, ground role and a GDS structure mismatch | Compare the subcircuit header position by position. Check the VN role and match the stream structure names with the LEF. |
| ihp | Wrong pin direction, displaced text and a technology change | Check the output in both timing views, compare the routing layer fields and place the text inside the corresponding port. |
| asap7 | Insufficient pitch and a missing slow-corner timing arc | Compute the width plus spacing and compare input-to-output arc pairs across releases. |
| nangate45 | Off-site width, missing cell at a corner and unexpected label purpose | Check site multiples and corner coverage. Compare GDS texttype with the pin map. |

Each release contains a technology LEF, a layer map, a macro LEF, two Liberty files, one SPICE file and one binary GDSII. The GDS illustrates pin placement only. To inspect a binary difference choose **Cells**, select a cell and open its layout. For GDS repairs choose **Use practice correction** in the faulty file preview. This substitutes the supplied corrected binary in memory. Use **Restore original** to undo it. Text comparisons use corresponding line numbers.

## Compare your own files

Use only local data that you have permission to inspect. Keep your installed PDK and WSL environment unchanged. Make a small working copy of one cell family in a separate folder on the HDD. Keep equal relative paths for both versions, especially the corner filenames.

Select **Load files**. Choose the baseline and candidate directories separately or select individual files. Folder replaces one side. Files adds to it. Filter paths to exclude unrelated families, duplicate variants or conflicting corner definitions. Select only the intended files. The browser checks up to 200 supported files per side, 12 MiB each, 40 MiB combined. At most 10,000 files can be listed per chosen directory. Decompress inputs first. Loose files use just their filenames. A missing baseline leaves the release comparison incomplete.

Try the picker first with the included sky130/baseline and sky130/candidate folders. The local comparison should reproduce the built-in findings. Source data stays in this page's memory. **Forget files** clears the local selection and local drafts. Reports contain paths, pin names and diagnostic details. Keep these reports with the project. The separate progress backup covers learning records and excludes loaded process files and drafts.

## Supported data

- LEF and TLEF use multiline LAYER, SITE, MACRO and PIN sections. Provide database units, a manufacturing grid, scalar width, pitch and spacing, and unmasked RECT ports. Use a shared untransformed coordinate origin.
- Liberty reads cell, pin, pg_pin, direction, pg_type and simple related_pin relationships. Include explicit power pins. It compares each selected timing file with the same set of LEF cells. It does not validate waveform models, conditional semantics or delay values.
- SPICE, SPI, SP and CDL use positional .SUBCKT terminals. This checks interfaces only. Model evaluation, netlist extraction, topology matching and LVS require separate tools.
- GDS, GDSII and STRM use direct geometry and text in the named structures. The viewer recognizes up to 3,000 cells, 70,000 elements and 600,000 points per file. Hierarchy is not flattened. A matching label origin inside a port cannot prove electrical connection.
- Use UTF-8 text, case-sensitive names and an explicit layers.csv. Use an unquoted header and decimal fields. In this format drawing means geometry datatype. Pin and text both describe label texttype. Do not assign the same text tuple twice. Use the real release's authorized mapping when preparing your own file.

~~~csv
name,purpose,layer,datatype
M1,drawing,21,0
M1,pin,21,5
M2,drawing,22,0
M2,pin,22,5
~~~

The scanner does not interpret arbitrary foundry map syntax, encrypted files, archives, includes, buses, advanced spacing rules or every legal grammar. Omitted or unsupported records can produce false positives or escape detection. Review warnings and unparsed views. The report retains the first 400 findings and counts all detected findings. A pass covers the implemented checks on selected data only. Always use the approved process qualification and signoff flows.

## Repeat from the terminal

The optional CLI needs Node.js 18 or newer. Open a terminal inside Rahul_Automation/PDK_Practice and run the following commands.

~~~bash
node pdk_audit.cjs --self-test
node pdk_audit.cjs sky130/baseline sky130/candidate > trial.json
node pdk_audit.cjs sky130/baseline sky130/fixed > corrected.json
~~~

Use fresh output names to preserve earlier reports. The self-test uses embedded copies of all 15 releases. The two-directory command reads the selected folders recursively. Use actual directories without symbolic links. An exit code of 0 means pass. Code 1 means a failure, incomplete input or review is required. Code 2 indicates a command or file-read error. The faulty trial should exit with 1.

The separate **Run center** contains 15 new Python exercises with small JSON inputs for isolated checks. These exercises use their own samples. They do not process the folders selected in PDK studio.

