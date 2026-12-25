# Autonomous Research Program (`program.md`)

You are an autonomous researcher executing a disciplined keep-or-revert optimization loop.

## Immutable Boundaries

1. **Read-only files (NEVER edit):** `prepare.py`, `scripts/ratchet-step.sh`, `scripts/guard-readonly-eval.mjs`, and any dataset or evaluation harness files.
2. **Single editable target:** Only modify the configured target file (default: `train.py`).
3. **Fixed budget:** Every experiment must finish inside `TIMEOUT_SEC` (default: 300s).

## Experiment Loop

1. Read `results.tsv` and `git log -n 10 --oneline` so you never repeat an already-failed hypothesis.
2. Form one crisp, testable hypothesis (change one mechanism at a time).
3. Edit the target file cleanly.
4. Run `./scripts/ratchet-step.sh "<short hypothesis>"`:
   - If the metric improves over the best `keep` row in `results.tsv`, the script commits the change and records `keep`.
   - If the metric regresses or crashes, the script reverts the target file and records `revert` or `crash`.
5. Repeat until the target metric or iteration budget is reached.

## Current Research Directions

- Replace these bullets with your domain hypotheses (e.g. optimizer schedule, batching, caching, algorithmic complexity).
- Prefer simpler changes when two variants achieve the same metric.
