@echo off
setlocal DisableDelayedExpansion
title Rahul's EDA Library v17 - Ubuntu session
echo Rahul's EDA Library v17
echo Keep this window open while using the local runner.
echo.
if not exist "%~dp0_system\eda_runner.py" goto missing
if not exist "%~dp0index.html" goto missing
where wsl.exe >nul 2>nul
if errorlevel 1 goto nowSL
if not "%~1"=="" goto named
echo Using your default WSL distribution.
wsl.exe --cd "%~dp0." --exec /usr/bin/python3 -I -B _system/eda_runner.py --serve --open
goto finished
:named
wsl.exe --distribution "%~1" --cd "%~dp0." --exec /usr/bin/python3 -I -B _system/eda_runner.py --serve --open
:finished
if not errorlevel 1 exit /b 0
echo.
echo Check that the Ubuntu drive is connected. Available WSL distributions
wsl.exe --list --verbose
echo From this directory you can run Start_WSL.cmd Ubuntu-USB with your distro name.
echo Or open Ubuntu in the extracted folder and run
echo python3 -I -B _system/eda_runner.py --serve --port 0
pause
exit /b 1
:missing
echo Extract the entire archive to a fresh folder before running this launcher.
pause
exit /b 1
:nowSL
echo WSL was not found. You can still double-click index.html to browse offline.
pause
exit /b 1
