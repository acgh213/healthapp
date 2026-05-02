#!/usr/bin/env bash
# Rebuild the app and restart the systemd service
set -e

export PATH="$HOME/.local/share/fnm:$PATH"
eval "$(fnm env --use-on-cd)"

cd "$(dirname "$0")/app"

echo "Building..."
pnpm build

echo "Restarting service..."
systemctl --user restart healthapp.service

echo "Done. Access at: https://creator.exe.xyz:8000/"
