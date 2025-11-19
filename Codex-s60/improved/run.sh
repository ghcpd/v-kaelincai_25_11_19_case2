#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export CI=true
echo "[improved] Installing dependencies..."
npm install
echo "[improved] Running tests..."
npm test
