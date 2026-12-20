@echo off
setlocal EnableExtensions DisableDelayedExpansion
pushd "%~dp0" || exit /b 2
echo Rahul's EDA automation archive
echo.
echo Step 1 - Preview the files in 00_Inbox.
call "_system\runner.cmd" preview
if errorlevel 2 goto end
echo.
echo Step 2 - Copy eligible files. The originals stay in 00_Inbox.
echo Files with naming problems or version conflicts are skipped.
choice /C YN /N /M "Copy now? [Y/N] "
if not "%errorlevel%"=="1" goto end
call "_system\runner.cmd" import
if errorlevel 1 echo Please review the messages above. No originals were deleted.
:end
popd
echo.
pause
