$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$env:CI = "true"
Write-Host "[baseline] Installing dependencies..."
npm install
Write-Host "[baseline] Running tests..."
npm test
