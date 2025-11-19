$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot
$env:CI = "true"
Write-Host "[improved] Installing dependencies..."
npm install
Write-Host "[improved] Running tests..."
npm test
