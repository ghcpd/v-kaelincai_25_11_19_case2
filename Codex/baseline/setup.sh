#!/bin/bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
VENV_DIR="$ROOT_DIR/.venv"

if [ ! -d "$VENV_DIR" ]; then
  python -m venv "$VENV_DIR"
fi

if [ -f "$VENV_DIR/bin/pip" ]; then
  PIP_BIN="$VENV_DIR/bin/pip"
else
  PIP_BIN="$VENV_DIR/Scripts/pip.exe"
fi

"$PIP_BIN" install --upgrade pip >/dev/null
"$PIP_BIN" install -r "$ROOT_DIR/requirements.txt"
