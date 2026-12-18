@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\vite\bin\vite.js" (
 echo Run npm ci in the FilePetal folder first.
 pause
 exit /b 1
)
if not exist "dist\index.html" (
 call npm.cmd run build
 if errorlevel 1 (
  pause
  exit /b 1
 )
)
call npm.cmd run preview -- --open
if errorlevel 1 pause
