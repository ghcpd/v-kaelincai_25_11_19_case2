#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "[run_all] Executing baseline project..."
"$ROOT_DIR/baseline/run.sh"

echo "[run_all] Executing improved project..."
"$ROOT_DIR/improved/run.sh"

echo "[run_all] Aggregating comparison report..."
python "$ROOT_DIR/comparison/generate_report.py"

echo "[run_all] Completed. See comparison/output for reports."
