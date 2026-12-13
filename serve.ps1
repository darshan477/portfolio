# Local preview before pushing - run from anywhere:
#   powershell -ExecutionPolicy Bypass -File "C:\Users\darshan j\portfolio\serve.ps1"
# Opens http://localhost:8000 in your browser. Ctrl+C to stop.
# NOTE: Keep this file pure ASCII for Windows PowerShell 5.1.

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
Write-Host "Serving portfolio at http://localhost:8000 (Ctrl+C to stop)" -ForegroundColor Cyan
Start-Process "http://localhost:8000"
python -m http.server 8000
