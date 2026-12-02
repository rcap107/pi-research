#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

mkdir -p "$HOME/bin" "$HOME/.pi/agent/extensions" "$HOME/.pi/agent/skills"

# Clean up old extension symlink name if present
if [ -L "$HOME/.pi/agent/extensions/paper-context.ts" ]; then
  rm "$HOME/.pi/agent/extensions/paper-context.ts"
fi

ln -sfn "$REPO_DIR/bin/pi-paper" "$HOME/bin/pi-paper"
ln -sfn "$REPO_DIR/bin/pi-tool" "$HOME/bin/pi-tool"
ln -sfn "$REPO_DIR/extensions/research-context.ts" "$HOME/.pi/agent/extensions/research-context.ts"
ln -sfn "$REPO_DIR/skills/tool-scout" "$HOME/.pi/agent/skills/tool-scout"

echo "Linked:"
echo "  $HOME/bin/pi-paper -> $REPO_DIR/bin/pi-paper"
echo "  $HOME/bin/pi-tool -> $REPO_DIR/bin/pi-tool"
echo "  $HOME/.pi/agent/extensions/research-context.ts -> $REPO_DIR/extensions/research-context.ts"
echo "  $HOME/.pi/agent/skills/tool-scout -> $REPO_DIR/skills/tool-scout"
echo "Run /reload in Pi (or restart Pi) to pick up the extension and skill."
