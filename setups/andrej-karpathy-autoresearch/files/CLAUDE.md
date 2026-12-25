# Autoresearch Harness (Claude Code)

Follow `program.md` as your research contract.

- Never modify read-only evaluator files (`prepare.py`, `scripts/ratchet-step.sh`, `scripts/guard-readonly-eval.mjs`). A `PreToolUse` hook enforces this with exit code 2.
- Read `results.tsv` before proposing a new change so you never retry a reverted idea.
- Execute every experiment through `./scripts/ratchet-step.sh "<hypothesis>"` so git commits only verified metric improvements.
- Keep edits minimal, single-hypothesis, and confined to the target file.
