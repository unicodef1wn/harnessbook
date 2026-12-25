#!/usr/bin/env bash
set -euo pipefail

# Trigger a single durable sandbox turn after checking required gateway config.
#
# Usage:
#   AI_GATEWAY_URL="https://ai-gateway.vercel.sh/v1" ./scripts/run-durable-turn.sh "Fix failing auth test"

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 \"<task prompt>\"" >&2
  exit 1
fi

TASK_PROMPT="$1"
SANDBOX_TIMEOUT_SEC="${SANDBOX_TIMEOUT_SEC:-600}"

if [ -z "${AI_GATEWAY_URL:-}" ]; then
  echo "[run-durable-turn] AI_GATEWAY_URL must be set so provider keys remain server-side." >&2
  exit 1
fi

echo "[run-durable-turn] Gateway: ${AI_GATEWAY_URL} | Timeout: ${SANDBOX_TIMEOUT_SEC}s"
exec claude -p "${TASK_PROMPT}" --output-format json
