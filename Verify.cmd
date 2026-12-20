@echo off
setlocal EnableExtensions DisableDelayedExpansion
pushd "%~dp0" || exit /b 2
echo Comparing each package with its original SHA-256 digest.
call "_system\runner.cmd" verify
if errorlevel 1 echo Review messages above and README.txt before making changes.
popd
echo.
pause
