#!/usr/bin/env bash
set -euo pipefail

if command -v ba >/dev/null 2>&1; then
  ba --version
  exit 0
fi

OS="$(uname -s)"
ARCH="$(uname -m)"
if [[ "$OS" != "Linux" || ( "$ARCH" != "x86_64" && "$ARCH" != "amd64" ) ]]; then
  echo "Baku auto-install expects Linux x86_64. On macOS or Windows install Baku on the host." >&2
  exit 1
fi

BIN_DIR="${BAKU_INSTALL:-$HOME/.local/bin}"
PREFIX="${BAKU_PREFIX:-$HOME/.local/share/baku}"
mkdir -p "$BIN_DIR" "$PREFIX"

if ! command -v zstd >/dev/null 2>&1; then
  cat > "$BIN_DIR/zstd" <<'EOF'
#!/usr/bin/env bash
set -euo pipefail
if [[ "${1:-}" != "-dcq" || $# -ne 2 ]]; then
  echo "unsupported zstd arguments: $*" >&2
  exit 2
fi
exec node -e "const fs=require('fs'),z=require('zlib'); const input=fs.createReadStream(process.argv[1]); input.on('error',e=>{console.error(e.message);process.exit(1)}); const stream=z.createZstdDecompress(); stream.on('error',e=>{console.error(e.message);process.exit(1)}); input.pipe(stream).pipe(process.stdout);" "$2"
EOF
  chmod 755 "$BIN_DIR/zstd"
fi

INSTALLER="$(mktemp)"
trap 'rm -f "$INSTALLER"' EXIT
curl -fsSL https://anoma.ly/release/baku/cli/stable/install -o "$INSTALLER"
PATH="$BIN_DIR:$PATH" BAKU_PREFIX="$PREFIX" BAKU_INSTALL="$BIN_DIR" sh "$INSTALLER"

if [[ -x "$BIN_DIR/ba" ]]; then
  "$BIN_DIR/ba" --version
else
  echo "Baku installer finished but $BIN_DIR/ba is missing" >&2
  exit 1
fi
