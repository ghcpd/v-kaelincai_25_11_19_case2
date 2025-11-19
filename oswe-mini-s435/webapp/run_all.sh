#!/bin/sh
set -e
ROOT=$(pwd)

echo "Installing root dev deps (playwright)"
npm install
npx playwright install

echo "Installing baseline and improved projects"
cd baseline
npm install
cd ../improved
npm install
cd $ROOT

echo "Building both projects"
npm --prefix baseline run build
npm --prefix improved run build

# Run baseline tests
echo "Running baseline tests..."
node shared/run_tests.js baseline

# Run improved tests
echo "Running improved tests..."
node shared/run_tests.js improved

# Compare
node shared/compare.js

echo "All done. Results in shared/results and shared/compare-report.json"
