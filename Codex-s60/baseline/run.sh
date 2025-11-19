#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export CI=true
echo "[baseline] Installing dependencies..."
npm install
echo "[baseline] Running tests..."
npm test
