# Update and deploy the portfolio - run from anywhere:
#   powershell -ExecutionPolicy Bypass -File "C:\Users\darshan j\portfolio\update.ps1" "your commit message"
# Or just double-click update.bat and type a message when asked.
#
# What it does:
#   1. Stages all changes in this folder
#   2. Commits them (uses your message, or "Update portfolio" by default)
#   3. Pushes to GitHub - GitHub Pages redeploys in ~30-60s
#
# NOTE: Keep this file pure ASCII. Windows PowerShell 5.1 reads BOM-less
# UTF-8 as ANSI, so characters like an em-dash would corrupt parsing.

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

function Exit-IfFailed([string]$Step) {
  if ($LASTEXITCODE -ne 0) {
    Write-Host ""
    Write-Host "FAILED at step: $Step (exit code $LASTEXITCODE)" -ForegroundColor Red
    Write-Host "Nothing was pushed. Fix the error above and try again." -ForegroundColor Red
    exit 1
  }
}

$msg = if ($args.Count -gt 0 -and $args[0]) { $args[0] } else { Read-Host "Commit message (Enter for default 'Update portfolio')" }
if (-not $msg) { $msg = "Update portfolio" }

Write-Host "Staging changes..." -ForegroundColor Cyan
git add -A
Exit-IfFailed "git add"

$status = git status --porcelain
if (-not $status) {
  Write-Host "Nothing to update - no changes detected." -ForegroundColor Green
  exit 0
}

Write-Host "Changes to commit:" -ForegroundColor Yellow
git status --short

Write-Host "Committing: $msg" -ForegroundColor Cyan
git commit -m $msg
Exit-IfFailed "git commit"

Write-Host "Pushing to GitHub (darshan477/portfolio)..." -ForegroundColor Cyan
git push origin main
Exit-IfFailed "git push"

Write-Host ""
Write-Host "Done! Live site (may take 30-60s to refresh):" -ForegroundColor Green
Write-Host "  https://darshan477.github.io/portfolio/"
Write-Host "Repo: https://github.com/darshan477/portfolio"
