Write-Output "Installing root dev deps"
npm install
npx playwright install

Write-Output "Installing baseline and improved"
cd baseline
npm install
cd ../improved
npm install
cd ..

Write-Output "Building projects"
npm --prefix baseline run build
npm --prefix improved run build

Write-Output "Running baseline tests"
node shared/run_tests.js baseline

Write-Output "Running improved tests"
node shared/run_tests.js improved

Write-Output "Comparing"
node shared/compare.js

Write-Output "Done. Results in shared/results and shared/compare-report.json"
