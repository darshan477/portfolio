# Update & deploy the portfolio — run from anywhere:
#   powershell -ExecutionPolicy Bypass -File "C:\Users\darshan j\portfolio\update.ps1" "your commit message"
# Or just double-click update.bat and type a message when asked.
#
# What it does:
#   1. Stages all changes in this folder
#   2. Commits them (uses your message, or "Update portfolio" by default)
#   3. Pushes to GitHub -> GitHub Pages redeploys in ~30-60s

$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$msg = if ($args.Count -gt 0 -and $args[0]) { $args[0] } else { Read-Host "Commit message (Enter for default 'Update portfolio')" }
if (-not $msg) { $msg = "Update portfolio" }

Write-Host "Staging changes..." -ForegroundColor Cyan
git add -A

$status = git status --porcelain
if (-not $status) {
  Write-Host "Nothing to update — no changes detected." -ForegroundColor Green
  exit 0
}

Write-Host "Changes to commit:" -ForegroundColor Yellow
git status --short

Write-Host "Committing: $msg" -ForegroundColor Cyan
git commit -m $msg

Write-Host "Pushing to GitHub (darshan477/portfolio)..." -ForegroundColor Cyan
git push origin main

Write-Host ""
Write-Host "Done! Live site (may take 30-60s to refresh):" -ForegroundColor Green
Write-Host "  https://darshan477.github.io/portfolio/"
Write-Host "Repo: https://github.com/darshan477/portfolio"
