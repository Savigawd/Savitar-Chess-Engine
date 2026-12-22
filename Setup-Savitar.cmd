@echo off
setlocal
cd /d "%~dp0"
echo.
echo SAVITAR CHESS ENGINE - Setup
echo ============================
where node.exe >nul 2>nul
if errorlevel 1 goto missing
where npm.cmd >nul 2>nul
if errorlevel 1 goto missing
node -e "if(Number(process.versions.node.split('.')[0]) < 20) process.exit(1)"
if errorlevel 1 goto missing
echo Installing pinned dependencies. This may take several minutes.
call npm.cmd ci --ignore-scripts
if errorlevel 1 goto failed
call npm.cmd run setup
if errorlevel 1 goto failed
call npm.cmd run verify
if errorlevel 1 goto failed
echo.
echo SETUP COMPLETE
echo In Chrome, visit chrome://extensions, enable Developer mode,
echo click Load unpacked, and select this folder:
echo "%CD%\extension"
echo.
pause
exit /b 0
:missing
echo Node.js 20 or newer and npm are required. Install them from https://nodejs.org/
echo Then run this setup again.
pause
exit /b 1
:failed
echo Setup failed. Review the error above and run this setup again.
pause
exit /b 1
