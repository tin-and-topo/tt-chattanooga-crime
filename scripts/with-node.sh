#!/usr/bin/env bash
# Run a command with the pinned Node.js first on PATH.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
REQUIRED="$(tr -d '[:space:]' < "$ROOT/.nvmrc")"
PREFIX="$HOME/.local/node-v${REQUIRED}"

if [[ -x "$PREFIX/bin/node" ]]; then
  export PATH="$PREFIX/bin:$HOME/.local/bin:$PATH"
fi

if [[ "$(node -v | sed 's/^v//')" != "$REQUIRED" ]]; then
  echo "Node.js ${REQUIRED} is required. Run bash scripts/setup.sh first." >&2
  exit 1
fi

exec "$@"
