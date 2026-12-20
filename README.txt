RAHUL'S EDA AUTOMATION ARCHIVE
Personal archive | Library v17.1000 | 20 December 2026

SETUP ONCE

1. Extract the whole ZIP to a fresh folder on the 2 TB external HDD.
   Choose a short path. A suggested location is
   <HDD>:\04_EDA_RESOURCES\Rahul_Automation\
   The ZIP already contains the Rahul_Automation folder. Extract it once.
   The HDD can use any drive letter. No partition or installation is needed.
2. Double-click index.html for the full V17.1000 website. START.html is the legacy
   catalog with package details and a filename maker. Keep _system beside it.
   For a plain list, open _system\Catalog.csv. Close the CSV before importing.
3. Verify.cmd is optional. It compares every registered file with its receipt.
   The first run should show 261 registered files checked and zero issues.
   No project needs to be run now.

The main archive is on the 2 TB HDD. Keep the 128 GB pendrive for Ubuntu-USB,
PDKs, Docker, installed tools and selected working copies. Leave the existing
WSL disk and recovery image where they are. Keep a separate, verified backup
of your personal work and archive on another physical device or approved
private backup. A catalog and checksums alone cannot recover lost files.

WHEN A NEW AUTOMATION ARRIVES

Save the unopened ZIP or single script directly in 00_Inbox. Use one file
per version. Keep the given name. If a name is missing, use Create a filename
in START.html and rename only the outer file. Do not change the real format.
Use a ZIP to preserve supporting files, imports and a multi-file layout.

  LVS__Calibre__ReportParser__v001.zip
  DRC__ICV__MarkerCount__v002.py
  MINE__Python__MyParser__v001.zip

These are examples of names, not a list of included files. Use letters, digits
and hyphens inside each field, double underscores between fields, and a version
of v001 or greater. Keep capitalization the same for each tool and package.
Use a new version for a revision, even when only one file changed.

Open Organize.cmd, check the preview, press Y once, then reopen START.html.
The importer only looks at ordinary files directly inside 00_Inbox. It never
launches the packages, scans other drives, removes existing originals or
extracts ZIPs. It creates folders and receipts, and regenerates Catalog.csv
and catalog.js. An import checks the SHA-256 hash of each copy. Inbox copies
are left in place. Once the archive and a separate backup have been checked,
you can clear only the redundant inbox copies at your discretion.

PLAN       Proposed new destination.
ADDED      Copied and checked against the source.
SAME       The same version was already stored and still matches.
CONFLICT   Same version with different data, a case mismatch or an existing
           different file. Check the original. Use a new version if needed.
SKIP       Unknown or unsupported name, empty input, subfolder or copy issue.
           Review the reason. Unrecognised files stay in the inbox.

RUN WITHOUT THE WINDOWS LAUNCHERS

Browsing requires only a browser. Organising requires Python 3.9 or newer
with the standard library. The launchers first try the Windows py launcher.
If unavailable they look for W:\WSL\Ubuntu\ext4.vhdx and use Ubuntu-USB.
This can start WSL. Connect both drives before starting. If WSL was used,
save work and stop WSL before ejecting the USB. Check the distribution is
Stopped in wsl.exe --list --verbose. Keep drives connected during copying.

Open PowerShell inside this extracted folder. If Windows Python is installed
as python.exe, run these commands individually as needed.

  python -I -B _system/organize.py preview
  python -I -B _system/organize.py import
  python -I -B _system/organize.py verify

Alternatively, with Ubuntu-USB connected and the HDD accessible from WSL,
run these in PowerShell in the same folder.

  wsl.exe -d Ubuntu-USB --exec python3 -I -B _system/organize.py preview
  wsl.exe -d Ubuntu-USB --exec python3 -I -B _system/organize.py import
  wsl.exe -d Ubuntu-USB --exec python3 -I -B _system/organize.py verify

If WSL cannot see the external HDD, use Windows Python, or leave the files
in 00_Inbox and browse the existing catalog until both drives are available.
The archive can also be organised from a Linux terminal in this folder using
python3 -I -B _system/organize.py followed by the action.

WHEN YOU WANT TO WORK ON A PACKAGE

Open Details. Copy only that package to a fresh directory under
~/EDA_Automation/work in Ubuntu-USB. Work on the copy. You can use Explorer
with Ubuntu running, via \\wsl.localhost\Ubuntu-USB\home\rahul, or the optional
checkout command shown under Details. Checkout checks the selected package
against its hash. It looks for the existing W: host mount and reserves 20 GiB
on it and in Linux. If it cannot confirm space it stops. The VHDX is never
opened or modified by the organiser itself. The reserve does not account for
unpacking or new build results. Check actual free space in Windows before a
large run. Linux virtual free space can be much larger than USB free space.

Keep one ZIP per project release. Extract each into its own working folder.
For ALUSweep v002, the supplied archive contains only two updated files.
Use a fresh working copy of v001 and apply the two files there only after
reviewing the changes. MetricsVariant is a separate saved variant.
For ALU64, follow the included README and rtl.f to avoid duplicate modules.
The included PV decks and report fixtures are teaching examples. Proprietary
tools and company data are not included. Check deck syntax, licences and
models separately before use. Imported packages are archived as data.
File hashes check integrity, not correctness, safety or signoff readiness.

For revisions, put your own changed code into MINE and selected reports into
RUN with the same naming pattern. PackSources previews selected source files
and creates a new small ZIP only with --save. It omits hidden files, build
folders, logs, results and many formats. It is not a complete backup. Check
every selection for personal or confidential data. Only store authorised
personal work. Keep large simulation runs and WSL images outside this archive.

RECOVERY AND PORTABILITY

Back up the entire Rahul_Automation folder, including _system/receipts.
Each receipt contains a relative path, byte count, provenance and SHA-256.
Keep the original untouched ZIP as another baseline for the initial packages.
Do not extract a fresh copy over a populated archive. To relocate the archive,
copy the whole folder, run Verify on the destination and compare file counts
before retiring any older copy.

MISSING or CHANGED indicates a mismatch against a receipt. Preserve both
copies. Inspect them and recover from an independently verified backup.
UNTRACKED indicates a file without a receipt. Move a copy to 00_Inbox under
a valid new name for controlled import. Do not edit the receipts to silence
an error. If a copy was interrupted, keep both copies. An identical, complete
destination can be registered on the next import. A partial file will never
be overwritten. Preserve it separately before retrying.

If an import was interrupted and there is no organiser process left, rename
the empty _system/busy.lock directory to busy.old before retrying. If the CSV
was open, close it and rerun the import. To regenerate only the two catalog
files, use the action refresh in place of preview. This uses existing receipts.
It does not repair damaged payloads or re-create missing receipts.

The packaged code is supplied for later review. No physical drive changes
were performed while preparing this archive.
