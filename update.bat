@echo off
REM Double-click this file after editing index.html / style.css / script.js
REM to commit + push to GitHub. GitHub Pages updates the live site automatically.
powershell -ExecutionPolicy Bypass -File "%~dp0update.ps1" %*
pause
