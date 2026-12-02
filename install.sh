#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

mkdir -p "$HOME/bin" "$HOME/.pi/agent/extensions"

ln -sf "$REPO_DIR/bin/pi-paper" "$HOME/bin/pi-paper"
ln -sf "$REPO_DIR/extensions/paper-context.ts" "$HOME/.pi/agent/extensions/paper-context.ts"

echo "Linked:"
echo "  $HOME/bin/pi-paper -> $REPO_DIR/bin/pi-paper"
echo "  $HOME/.pi/agent/extensions/paper-context.ts -> $REPO_DIR/extensions/paper-context.ts"
echo "Run /reload in Pi (or restart Pi) to reload the extension."
