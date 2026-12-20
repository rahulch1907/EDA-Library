# Export or import a separate WSL distribution. Never unregisters or overwrites one.
param([Parameter(Mandatory=$true)][ValidateSet('Backup','Restore')] [string]$Mode,
      [Parameter(Mandatory=$true)] [string]$Distro,
      [Parameter(Mandatory=$true)] [string]$Archive,
      [string]$NewFolder, [switch]$Apply)
$ErrorActionPreference='Stop'
if ($Distro -notmatch '^[a-zA-Z0-9][a-zA-Z0-9_.-]+$') { throw 'Use a simple distribution name.' }
$Archive=[IO.Path]::GetFullPath($Archive)
if ($Mode -eq 'Backup') {
    if ((Test-Path -LiteralPath $Archive) -or (Test-Path -LiteralPath "$Archive.sha256")) {throw 'Choose a new archive name.'}
    Write-Host "Export $Distro to $Archive after saving work and closing WSL applications."
    if (!$Apply) {return}
    wsl.exe --export $Distro $Archive
    if ($LASTEXITCODE -ne 0) {throw 'Export failed.'}
    (Get-FileHash -LiteralPath $Archive -Algorithm SHA256).Hash | Set-Content -LiteralPath "$Archive.sha256" -Encoding ascii
} else {
    if (!$NewFolder -or (Test-Path -LiteralPath $NewFolder)) {throw 'Use a new folder.'}
    if ((Get-FileHash -LiteralPath $Archive -Algorithm SHA256).Hash -ne (Get-Content -LiteralPath "$Archive.sha256" -Raw).Trim()) {throw 'Checksum mismatch.'}
    Write-Host "Import $Archive to a new distribution $Distro in $NewFolder"
    if (!$Apply) {return}
    wsl.exe --import $Distro $NewFolder $Archive --version 2
    if ($LASTEXITCODE -ne 0) {throw 'Import failed. Check for name conflicts and available space.'}
}

