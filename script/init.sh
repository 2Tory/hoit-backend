#!/bin/bash

set -e

# Remove all node_modules in monorepo
find . -type d -name "node_modules" -prune -exec rm -rf '{}' +

echo "[✔] All node_modules removed."

# Remove all dist folders
find . -type d -name "dist" -prune -exec rm -rf '{}' +

echo "[✔] All dist folders removed."

# Remove pnpm-lock.yaml in root
if [ -f pnpm-lock.yaml ]; then
  rm pnpm-lock.yaml
  echo "[✔] pnpm-lock.yaml removed."
fi

# Remove pnpm store (cache)
pnpm store prune || true

echo "[✔] pnpm store pruned."

# Remove TurboRepo cache
rm -rf .turbo
find . -type d -name ".turbo" -prune -exec rm -rf '{}' +

echo "[✔] All turbo caches removed."

echo "[✔] Monorepo clean complete."
