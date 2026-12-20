Rahul’s EDA Library · Workstation V15.99

Start with the 800 challenges
Open index.html in a modern browser and choose Workstation. Practice contains ten topic banks with repeatable variations. Each numbered folder in challenges has its own brief, inputs, expected answer and solution. The full department cases are linked from the last 50 release audits. New variants reuse the same skill and are generated on demand. Record a failed attempt to add it to the review queue. A solution-assisted pass keeps it in review. The skill map scores the latest attempt. The overall solved count counts unique independent passes.

Keep your work
Use Guide & backup to export and merge Workstation scores, interview ratings, portfolio entries, a saved estimate, selected log excerpts and notes. Merge keeps an existing time estimate. The original Library progress and snippet repository have their own backups. Browser storage may be scoped to the exact file or web address. Export before moving the page or changing browser. Drafts, source imports, test reports and GDS files are temporary. Only use data you have permission to keep.

Geometry and verification
Generated patterns use 1 nm database units, metal 10/0 and cut 11/0. Choose 1–3000 flat cells. Save a suite, extract it and run its command in a folder with the KLayout Python module. For a separate virtual environment, use
python3 -m venv ~/pvcheck
~/pvcheck/bin/python -m pip install klayout==0.30.14
~/pvcheck/bin/python geometry99.py patterns/width.gds --rule width --limit 100 > width.json
~/pvcheck/bin/python geometry99.py before.gds --other after.gds --layer 10/0 > xor.json

For an imported result, the browser matches the SHA-256 of the exact GDS bytes before comparing cell verdicts. The independent checker flattens recursively per top name and merges geometry. Use --top NAME for one top. Thresholds use database units or squared units for area. Enclosure expands the cut by the integer threshold and checks containment. A blank layer is recorded as null. XOR areas measure geometric coverage and ignore labels. The browser comparator instead pairs flat boundaries by cell, layer and datatype and ignores text. A possible modification is a single unmatched boundary on each side within one bucket. Keep the original GDS for final inspection.

The teaching process supports rectangular MOS extraction, single-height vertical crossings and two routing metals. GDS input for connectivity must follow the supplied training stream and use a matching reference. Try PV-001/golden.gds and candidate.gds with CELL_001. The polygon editor exports flat GDS boundaries separately. The derived-layer grammar, false-pass model and // @ probes are training aids. Always check real decks with the appropriate qualified tool and PDK. Cross-tool correlation takes normalized cell and status columns. A disagreement is a prompt to investigate.

Automation projects
Use the built-in projects/Python, projects/Tcl and projects/Bash or export a custom project from Code editor. Review all code before execution. These programs have your normal user permissions and the harness is not a sandbox. Linux or WSL with Python 3.9+ and the matching interpreter is required. In a project directory run
python3 studio99.py --jobs 2
python3 studio99.py --console
python3 studio99.py --jobs 2 --repeat 3 --every 60

The console accepts deps, source, test, run 3, debug 3 4, git, diff and quit. Python uses pdb with line breakpoints. Bash tracing can expose values, so use training inputs only. Tcl runs the selected input. Batch tests use standard input, strip surrounding output whitespace and report exit code, timing, stderr, output and peak process RSS in KiB. A test times out after 10 seconds. Keep output below 8192 bytes. Import the dated report in Test reports or Git history. Repeating jobs wait between batches while the terminal stays open. Git history is read from the containing repository. Review reports before sharing.

Browser console
In the full library, Start_WSL.cmd opens a temporary local session. The console accepts list, info, run N and clear for bundled programs. The private site and double-click page do not send commands to a Linux shell. Custom projects use the separate WSL console above. The website runs on plain HTML, CSS and browser JavaScript. Optional older replay utilities may require Node.js.

Resource vault
Start from Workstation in WSL. First choose a fresh folder on the HDD, for example /mnt/h/eda-vault if H is your actual drive. Replace ~/eda-vault in the examples. Check available space and keep separate backups. The vault uses dedicated bare Git repositories, never edits existing working trees and requires --apply for downloads. Check the catalog for numeric repository IDs in display order. Public hosting and installation links need network access. Third-party software and commercial tools are not embedded.
python3 vault99.py ~/eda-vault --snapshot --repos 1 3 --wheels klayout==0.30.14 --debs tcl git
python3 vault99.py ~/eda-vault --snapshot --repos 1 3 --wheels klayout==0.30.14 --debs tcl git --apply
python3 vault99.py ~/eda-vault --verify
python3 restore99.py ~/eda-vault ~/pv-test
python3 restore99.py ~/eda-vault ~/pv-test --apply

Use --repeat 4 --every 3600 on a sync command for four foreground cycles. Review source licenses, revisions and package provenance before using resources. Wheel restoration creates a fresh venv for a compatible Python and OS. Use one compatible set of versions per vault. The snapshot records installed versions for reference. Ubuntu package download covers explicitly named packages only. Bare repositories omit LFS content and separate submodules. For a working copy use git clone ~/eda-vault/repos/KLayout--klayout.git ~/klayout-study. Keep the original snapshot and verify the new copy. See vault40.py --help for read-only scans and copy checks.

Ubuntu recovery on Windows
In PowerShell, check wsl.exe --list --verbose. Save your work, close WSL applications, and choose a new archive path with sufficient space outside the Ubuntu drive. Preview the operations below. Add -Apply only to an operation you have reviewed. The restore requires the SHA-256 sidecar created by backup, an unused distribution name and a fresh folder. Keep your source distribution, backup and checksum until you have opened and verified a separate restored copy. No command unregisters a distro.
.\recovery99.ps1 -Mode Backup -Distro Ubuntu -Archive H:\Ubuntu-Backup.tar
.\recovery99.ps1 -Mode Restore -Distro Ubuntu-Test -Archive H:\Ubuntu-Backup.tar -NewFolder H:\Ubuntu-Test

Diagnostics and career
Keyword matches, syntax checks and rule-based outlines stay in the browser. Check suggestions against the original source. Use Career to document sanitized results, estimate saved time and review an interview answer. The roadmap prioritizes unresolved attempts then topics with the least independent completion. Reports exports Markdown and a standalone HTML presentation with navigation and print styling.

References
https://learn.microsoft.com/en-us/windows/wsl/basic-commands
https://www.klayout.de/doc-qt5/code/class_Region.html
https://pip.pypa.io/en/stable/cli/pip_download/
