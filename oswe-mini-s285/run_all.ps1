# Run both baseline and improved projects, gather results
Write-Output 'Setting up baseline...'
Push-Location baseline; npm install; Pop-Location
Write-Output 'Setting up improved...'
Push-Location improved; npm install; Pop-Location
# Run baseline
Write-Output 'Running baseline server and tests'
$baselineProc = Start-Process -PassThru -NoNewWindow -FilePath powershell -ArgumentList "-c cd $PWD\baseline; npm start";
Start-Sleep -Seconds 2
Push-Location baseline; npm test; Pop-Location
# Stop baseline (kill node by process name)
Get-Process node -ErrorAction SilentlyContinue | Where-Object { $_.Path -like '*baseline*' } | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 1
# Run improved
Write-Output 'Running improved server and tests'
$improvedProc = Start-Process -PassThru -NoNewWindow -FilePath powershell -ArgumentList "-c cd $PWD\improved; npm start";
Start-Sleep -Seconds 2
Push-Location improved; npm test; Pop-Location
# Stop improved
Get-Process node -ErrorAction SilentlyContinue | Where-Object { $_.Path -like '*improved*' } | Stop-Process -Force -ErrorAction SilentlyContinue
# Aggregate
Write-Output 'Aggregating results'
$baseResults = Get-Content baseline\results.json -ErrorAction SilentlyContinue | Out-String
$impResults = Get-Content improved\results.json -ErrorAction SilentlyContinue | Out-String
# wrap into valid JSON
$agg = "{`"baseline`": $baseResults, `"improved`": $impResults }"
Set-Content aggregated_results.json $agg
Write-Output 'Generating comparison report'
node tools/generate_report.js
Write-Output 'Done.'
