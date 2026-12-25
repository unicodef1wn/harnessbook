#!/usr/bin/env bash
set -euo pipefail

# Karpathy Autoresearch Git Ratchet Loop runner.
# Runs one time-boxed experiment, extracts a scalar metric, appends results.tsv,
# commits on improvement ("keep"), or reverts TARGET_FILE on regression ("revert"/"crash").
#
# Env vars:
#   TARGET_FILE       Editable target file (default: train.py)
#   EVAL_CMD          Command to run (default: python3 train.py)
#   METRIC_REGEX      Regex with capture group 1 for numeric metric (default: val_bpb=([0-9.]+))
#   METRIC_DIRECTION  "lower" (default) or "higher"
#   TIMEOUT_SEC       Hard wall-clock budget in seconds (default: 300)

HYPOTHESIS="${1:-experiment}"
TARGET_FILE="${TARGET_FILE:-train.py}"
EVAL_CMD="${EVAL_CMD:-python3 train.py}"
METRIC_REGEX="${METRIC_REGEX:-val_bpb=([0-9.]+)}"
METRIC_DIRECTION="${METRIC_DIRECTION:-lower}"
TIMEOUT_SEC="${TIMEOUT_SEC:-300}"
LEDGER="results.tsv"

if [ ! -f "$LEDGER" ]; then
  printf 'timestamp\tcommit\tmetric\tstatus\tdescription\n' > "$LEDGER"
fi

TS="$(date -u +%Y-%m-%dT%H:%M:%SZ)"
SHORT_SHA="$(git rev-parse --short HEAD 2>/dev/null || echo 'no-git')"
LOG_FILE="$(mktemp)"
trap 'rm -f "$LOG_FILE"' EXIT

set +e
if command -v timeout >/dev/null 2>&1; then
  timeout "${TIMEOUT_SEC}" bash -lc "${EVAL_CMD}" >"$LOG_FILE" 2>&1
  EXIT_CODE=$?
else
  bash -lc "${EVAL_CMD}" >"$LOG_FILE" 2>&1
  EXIT_CODE=$?
fi
set -e

if [ "$EXIT_CODE" -ne 0 ]; then
  git checkout -- "$TARGET_FILE" 2>/dev/null || true
  printf '%s\t%s\tNaN\tcrash\t%s\n' "$TS" "$SHORT_SHA" "$HYPOTHESIS" >> "$LEDGER"
  echo "[ratchet] CRASH (exit ${EXIT_CODE}) - reverted ${TARGET_FILE}" >&2
  exit 1
fi

METRIC="$(node -e '
const fs = require("node:fs");
const text = fs.readFileSync(process.argv[1], "utf8");
const re = new RegExp(process.argv[2]);
const m = text.match(re);
if (m && m[1]) process.stdout.write(m[1]);
' "$LOG_FILE" "$METRIC_REGEX")"

if [ -z "$METRIC" ]; then
  git checkout -- "$TARGET_FILE" 2>/dev/null || true
  printf '%s\t%s\tNaN\tcrash\t%s (metric not found)\n' "$TS" "$SHORT_SHA" "$HYPOTHESIS" >> "$LEDGER"
  echo "[ratchet] Metric regex did not match output - reverted ${TARGET_FILE}" >&2
  exit 1
fi

IMPROVED="$(node -e '
const fs = require("node:fs");
const cur = Number(process.argv[1]);
const dir = process.argv[2];
const lines = fs.readFileSync(process.argv[3], "utf8").trim().split(/\r?\n/).slice(1);
let best = null;
for (const l of lines) {
  const [, , val, status] = l.split("\t");
  if (status !== "keep") continue;
  const n = Number(val);
  if (Number.isNaN(n)) continue;
  if (best === null || (dir === "lower" ? n < best : n > best)) best = n;
}
const ok = best === null || (dir === "lower" ? cur < best : cur > best);
process.stdout.write(ok ? "1" : "0");
' "$METRIC" "$METRIC_DIRECTION" "$LEDGER")"

if [ "$IMPROVED" = "1" ]; then
  git add "$TARGET_FILE"
  git commit -m "exp: ${HYPOTHESIS} (metric=${METRIC})" >/dev/null 2>&1 || true
  NEW_SHA="$(git rev-parse --short HEAD 2>/dev/null || echo 'no-git')"
  printf '%s\t%s\t%s\tkeep\t%s\n' "$TS" "$NEW_SHA" "$METRIC" "$HYPOTHESIS" >> "$LEDGER"
  echo "[ratchet] KEEP metric=${METRIC} (${NEW_SHA})"
else
  git checkout -- "$TARGET_FILE" 2>/dev/null || true
  printf '%s\t%s\t%s\trevert\t%s\n' "$TS" "$SHORT_SHA" "$METRIC" "$HYPOTHESIS" >> "$LEDGER"
  echo "[ratchet] REVERT metric=${METRIC} (did not beat best)"
fi
