# Autoresearch Harness (Codex)

Follow `program.md` as your research contract.

- Never modify read-only evaluator files (`prepare.py`, `scripts/ratchet-step.sh`, `scripts/guard-readonly-eval.mjs`).
- Read `results.tsv` before each experiment so you never repeat a reverted hypothesis.
- Execute every experiment through `./scripts/ratchet-step.sh "<hypothesis>"` so only verified improvements are committed.
- Keep edits minimal, single-hypothesis, and confined to the target file.
