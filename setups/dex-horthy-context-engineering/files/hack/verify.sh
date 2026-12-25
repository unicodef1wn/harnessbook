#!/usr/bin/env bash
set -euo pipefail

# Deterministic project verification entrypoint (HumanLayer `hack/` pattern).
# Customize the commands below so Claude Code runs one predictable check per phase.

if [ -n "${VERIFY_CMD:-}" ]; then
  echo "[hack/verify] Running VERIFY_CMD: ${VERIFY_CMD}"
  exec bash -lc "${VERIFY_CMD}"
fi

if [ -f package.json ]; then
  echo "[hack/verify] Running npm test"
  exec npm test
fi

echo "[hack/verify] No VERIFY_CMD or package.json found; nothing to run."
