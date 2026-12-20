@echo off
setlocal EnableExtensions DisableDelayedExpansion
if not exist "_system\organize.py" goto missing
where.exe py.exe >nul 2>nul
if errorlevel 1 goto trywsl
py.exe -3 -I -B -c "import sys; sys.exit(int(sys.version_info[:2] < (3,9)))" >nul 2>nul
if not errorlevel 1 goto win
:trywsl
if not exist "W:\WSL\Ubuntu\ext4.vhdx" goto missing
where.exe wsl.exe >nul 2>nul
if errorlevel 1 goto missing
echo Using Python in Ubuntu-USB. Keep the USB connected until WSL is stopped.
wsl.exe -d Ubuntu-USB --exec python3 -I -B _system/organize.py %1
if errorlevel 1 goto wslerror
exit /b 0
:wslerror
echo If Ubuntu could not access the HDD, see the manual commands in README.txt.
echo If files were skipped, check their names and versions.
exit /b 1
:win
py.exe -3 -I -B "_system\organize.py" %1
exit /b %errorlevel%
:missing
echo Extract the complete folder onto your HDD. To import, use Windows Python 3.9+
echo or connect the Ubuntu-USB drive at W: and retry. See README.txt.
echo The offline catalog can still be opened without Python.
exit /b 2
