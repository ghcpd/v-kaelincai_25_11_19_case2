#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
VENV_DIR="$ROOT_DIR/.venv"

if [ ! -d "$VENV_DIR" ]; then
  "$ROOT_DIR/setup.sh"
fi

if [ -f "$VENV_DIR/bin/python" ]; then
  PY_BIN="$VENV_DIR/bin/python"
else
  PY_BIN="$VENV_DIR/Scripts/python.exe"
fi

export PYTHONPATH="$ROOT_DIR"
cd "$ROOT_DIR"
"$PY_BIN" -m pytest -q
