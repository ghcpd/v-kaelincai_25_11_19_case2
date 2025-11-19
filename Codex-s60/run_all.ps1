$ErrorActionPreference = "Stop"
Push-Location $PSScriptRoot
try {
	Write-Host "[root] Running baseline..."
	& "$PSScriptRoot\baseline\run.ps1"
	Write-Host "[root] Running improved..."
	& "$PSScriptRoot\improved\run.ps1"
	Write-Host "[root] Aggregating results..."
	node "$PSScriptRoot\scripts\aggregate.js"
}
finally {
	Pop-Location
}
