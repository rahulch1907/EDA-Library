# Rahul’s EDA Library V17

The 25 new automation projects include independent Python drills in Run center. The full text analyses share JavaScript with the browser. See Automation_Projects/README.md for the Node.js CLI and the Python assignment grader.

PV Academy includes 60 Python entries in Run center. To compare the same checks across Python, Tcl and Bash on all three inputs, see PV_Academy/README.md. Each of the 540 course runs uses a supplied example.

## Choose an entry point

| Goal | Open | What happens |
| --- | --- | --- |
| Browse, study or edit a copy | index.html | The plain HTML, CSS and JavaScript app runs in your browser. No server required. |
| Run checks from the page | Start_WSL.cmd in the extracted folder | Python serves a local copy of the original page and runs selected packages inside Ubuntu. |
| Run in Ubuntu without a local website | Run center → Download job | A single Python file contains your queue, its packages and any selected custom input. |
| Plan an implementation sweep | PPA studio → Sweep planner | Download sweep.py for a configured Ubuntu ORFS installation. See PPA_Project/README.md. |
| Check archive integrity | Verify.cmd | The existing Windows organizer verifies 261 archive entries. |

Keep the 128 GB USB available for Ubuntu and active tools. Extract the ZIP to a fresh folder on the 2 TB HDD. Do not replace a working V3, V4, V5, V6 or V7 folder. The extracted folder named Rahul_Automation contains both the page and its launcher.

## First live run

1. Connect the drive hosting Ubuntu and open the extracted folder on Windows.
2. Double-click Start_WSL.cmd. Keep this window open. The default WSL distribution needs Python 3.9 or later at /usr/bin/python3.
3. If the browser does not open, copy the complete private link printed in that window to your local Chrome or Edge browser. A fresh launch creates a new session key. Keep it private.
4. In **Run center**, select **Quick start**. Leave **Both examples** selected. Choose **Run in WSL**. This runs four small programs with two inputs each.
5. Expand a result to compare actual and expected output. Export JSON if you want a durable record.
6. Press Ctrl+C in the launcher terminal to stop the local session. Close other WSL work and shut down your USB-based distribution before safely ejecting the drive.

If your Ubuntu distribution is not the default, open **Command Prompt** in the extracted directory. Use the exact distribution name reported by the first command. The second command illustrates a distribution named Ubuntu-USB.

~~~bat
wsl.exe --list --verbose
Start_WSL.cmd Ubuntu-USB
~~~

You can also open Ubuntu directly in the extracted Rahul_Automation folder and start a session on any available local port.

~~~bash
python3 -I -B _system/eda_runner.py --serve --port 0
~~~

The service binds to 127.0.0.1 on port 8765 unless you specify another port. Only the page opened through the launcher's session link can call the local run API. A Windows browser needs localhost access to the WSL session. If that is unavailable, use the portable job. No router changes or public server are required.

## Interpreters and data

The runner uses the Python standard library. It does not need pip, a project virtual environment or Docker. The three Tcl programs require /usr/bin/tclsh and two shell programs require /usr/bin/bash. The remaining 240 programs are Python. The Environment tab shows extra EDA tools found on the launcher's PATH. This is an inventory, with no license check or EDA tool invocation. A noninteractive WSL launch may omit tools added by shell startup files.

- **245 runnable packages** include 490 reference executions. The other 16 entries contain independent examples, data, decks or design assets outside the runner.
- **225 labs** support edited JSON or CSV. Choose Run input inside a lab to send the current text to the original script. Use small samples of up to 64 KiB. A custom run contains one package.
- **My workflow** loads a workflow you saved in the Workflows panel. Each step consumes its own input. There is no implicit chaining of outputs.
- **Stop after current check** prevents the next package from starting. Each individual example has an eight-second timeout.

The local edition reads the V17 packages beside its launcher. Connecting another archive changes the catalog view only. The runner verifies each release ZIP before reading the named script. It runs the original program in a temporary directory and does not execute editor drafts, uploaded programs, arbitrary commands, commercial decks or files from other folders.

## Portable and terminal runs

Download a job from Run center. In the directory where you saved it, run the following command in Ubuntu. If your browser renamed a duplicate download, use the actual filename.

~~~bash
python3 -I -B run_eda.py
~~~

A new EDA-results JSON file appears in your current directory. Choose **Import results** on the standalone page or in a local session. The same feature reads Example_results.json, a four-package Linux test report supplied with the ZIP. No previous report is overwritten.

From the extracted archive, the following commands display tool availability and execute both examples of all 245 packaged checks.

~~~bash
python3 -I -B _system/eda_runner.py --info
python3 -I -B _system/eda_runner.py --all
~~~

## Reading the output

| Status | Meaning |
| --- | --- |
| Matched | Actual text matches the bundled answer exactly. Deliberate violations may appear in a matching answer. |
| Different | A script exited successfully with unexpected output. Inspect the two outputs and the runtime version. |
| Error | An interpreter, input, archive or execution failed. Inspect the message and standard error. |
| Computed | A custom input produced output. Review the result against your design requirements. |

Compare runs in Results using the comparison selector. The viewer pairs the same package, run mode and input hashes and reports output changes separately from runtime changes. Short timings include interpreter startup and should not be treated as tool benchmarks. Imported reports are checked against the bundled package metadata and expected outputs. They are not signed evidence of execution.

## Privacy and continuity

No live connection is made from the hosted edition or a standalone file. The local runner uses only the browser on the same computer. Treat exported jobs and reports as private. A portable job contains the input, and a JSON report can contain input-derived output. Import only files you trust. Use personal or synthetic data.

History holds up to 12 recent reports per browser origin when storage is available. Custom results stay in the tab until exported. Use My progress to export and merge V3/V4/V5/V6/V7/V8/V9/V10/V11/V12/V17 notes, stars, completion and workflow selections separately. The file, hosted site and local session can have separate browser storage.

## Editing the website

Keep an original index.html alongside the launcher. Edit _web/template.html, CSS and ordinary JavaScript files in _web, then run python3 _web/rebuild.py from the extracted folder. This generates custom.html for offline use. The live launcher checks the original page hash and will refuse a modified index.html. The runner source template is also included in _web. No rebuild is needed to use the release.
