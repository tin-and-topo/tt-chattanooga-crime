#!/usr/bin/env bash
# Shared setup for Codespaces, Cursor cloud agents, the dev container, and CI.
# Installs the Node version pinned in .nvmrc when the current runtime differs.
# Does not read or write secrets.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

REQUIRED="$(tr -d '[:space:]' < "$ROOT/.nvmrc")"
if [[ -z "$REQUIRED" ]]; then
  echo "Missing Node pin in .nvmrc" >&2
  exit 1
fi

PREFIX="$HOME/.local/node-v${REQUIRED}"

node_version() {
  local bin="$1"
  if [[ -x "$bin" ]]; then
    "$bin" -v | sed 's/^v//'
  else
    echo ""
  fi
}

install_pinned_node() {
  local version="$1"
  local os arch tarball expected actual tmp
  os="$(uname -s)"
  arch="$(uname -m)"

  if [[ "$os" != "Linux" ]]; then
    echo "This setup script installs Node on Linux, including WSL2 and cloud containers. Found: $os" >&2
    exit 1
  fi

  case "$arch" in
    x86_64|amd64)
      arch="x64"
      expected="1866b4e5a0116e006cdffd40c32980429760613406df18fa5e8900efd0a662cd"
      ;;
    aarch64|arm64)
      arch="arm64"
      expected="445cbe20f8dd106dabd470c81bcb0f7758684dac81dc2b68dffcb8af6de927b5"
      ;;
    *)
      echo "Unsupported architecture: $arch" >&2
      exit 1
      ;;
  esac

  tarball="node-v${version}-linux-${arch}.tar.gz"
  tmp="$(mktemp -d)"

  echo "Installing Node.js ${version} (${arch})"
  curl -fsSL "https://nodejs.org/dist/v${version}/${tarball}" -o "$tmp/$tarball"
  actual="$(sha256sum "$tmp/$tarball" | awk '{print $1}')"
  if [[ "$actual" != "$expected" ]]; then
    rm -rf "$tmp"
    echo "Node.js tarball checksum mismatch for ${tarball}" >&2
    exit 1
  fi

  rm -rf "$PREFIX"
  mkdir -p "$PREFIX" "$HOME/.local/bin"
  tar -xzf "$tmp/$tarball" -C "$PREFIX" --strip-components=1
  rm -rf "$tmp"

  ln -sfn "$PREFIX/bin/node" "$HOME/.local/bin/node"
  ln -sfn "$PREFIX/bin/npm" "$HOME/.local/bin/npm"
  ln -sfn "$PREFIX/bin/npx" "$HOME/.local/bin/npx"

  if command -v sudo >/dev/null 2>&1 && sudo -n true >/dev/null 2>&1; then
    sudo mkdir -p /usr/local/bin
    sudo ln -sfn "$PREFIX/bin/node" /usr/local/bin/node
    sudo ln -sfn "$PREFIX/bin/npm" /usr/local/bin/npm
    sudo ln -sfn "$PREFIX/bin/npx" /usr/local/bin/npx
  elif [[ -w /usr/local/bin ]]; then
    ln -sfn "$PREFIX/bin/node" /usr/local/bin/node
    ln -sfn "$PREFIX/bin/npm" /usr/local/bin/npm
    ln -sfn "$PREFIX/bin/npx" /usr/local/bin/npx
  fi
}

if [[ "$(node_version "$PREFIX/bin/node")" != "$REQUIRED" ]]; then
  if command -v node >/dev/null 2>&1 && [[ "$(node -v | sed 's/^v//')" == "$REQUIRED" ]]; then
    echo "Using existing Node.js $(node -v)"
  else
    install_pinned_node "$REQUIRED"
  fi
fi

if [[ -x "$PREFIX/bin/node" ]]; then
  export PATH="$PREFIX/bin:$HOME/.local/bin:$PATH"
  hash -r
fi

CURRENT="$(node -v | sed 's/^v//')"
if [[ "$CURRENT" != "$REQUIRED" ]]; then
  echo "Node.js ${REQUIRED} is required. Found: ${CURRENT:-none}" >&2
  echo "Open a new shell, or put $PREFIX/bin on PATH." >&2
  exit 1
fi

if [[ ! -f "$ROOT/package-lock.json" ]]; then
  echo "package-lock.json is required for npm ci" >&2
  exit 1
fi

npm ci

echo "Setup complete. Node.js $(node -v) ($(command -v node))"
