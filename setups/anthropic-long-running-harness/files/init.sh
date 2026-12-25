#!/usr/bin/env bash
# Deterministic session boot script for the two-agent long-running harness.
# Every Coding Worker session runs `./init.sh` before making code changes.
set -euo pipefail

echo "[init] Working directory: $(pwd)"

echo "[init] Verifying harness files..."
node scripts/verify-handoff.mjs --boot

# Optional: uncomment and adapt for your project's dev stack.
# pnpm install --frozen-lockfile
# pnpm dev >/tmp/app-dev.log 2>&1 &

if [[ -n "${HEALTH_URL:-}" ]]; then
  echo "[init] Checking baseline health at ${HEALTH_URL}..."
  curl -fsS "${HEALTH_URL}" >/dev/null
fi

echo "[init] Baseline ready."
