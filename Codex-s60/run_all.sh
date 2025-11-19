#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
echo "[root] Running baseline..."
./baseline/run.sh
echo "[root] Running improved..."
./improved/run.sh
echo "[root] Aggregating results..."
node ./scripts/aggregate.js
