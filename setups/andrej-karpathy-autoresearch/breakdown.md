# Autoresearch Ratchet Loop (`program.md` + Single-File Budget)

Distilled from Andrej Karpathy's March 2026 [karpathy/autoresearch](https://github.com/karpathy/autoresearch) repository, generalized so you can run overnight autonomous optimization loops on **Claude Code** or **Codex** for ML training (`val_bpb`), query latency, bundle size, or benchmark throughput.

## Why this setup works

Most overnight coding loops fail because the agent drifts across dozens of files, rewrites the benchmark to look better, or accumulates broken half-edits. Karpathy's autoresearch design eliminates all three failure modes with three strict constraints:

1. **Three-file boundary:**
   - Read-only evaluator (`prepare.py` or your benchmark script): the agent can read it, never modify it.
   - Single editable target (`train.py` or your target module): the only file mutated per experiment.
   - Human-authored `program.md`: the high-level research strategy and constraints.
2. **Fixed time budget per experiment:** Every run has a hard timeout (for example 300 seconds for single-GPU training, or 60 seconds for a CPU benchmark), making experiments directly comparable.
3. **Git as a ratchet (`results.tsv` + keep-or-revert):** If the metric improves over the best recorded baseline, commit it and log `keep`. If it regresses or crashes, revert the target file immediately with `git checkout` and log `revert` or `crash`. The branch moves strictly forward.

## Drop-in usage

Install with the Harnessbook CLI:

```bash
npx github:unicodef1wn/harnessbook add andrej-karpathy-autoresearch --target /path/to/your-repo
```

Run a single ratchet step manually or let the agent invoke it in a loop:

```bash
TARGET_FILE=train.py \
EVAL_CMD="python train.py" \
METRIC_REGEX="val_bpb=([0-9.]+)" \
METRIC_DIRECTION=lower \
TIMEOUT_SEC=300 \
./scripts/ratchet-step.sh "Try cosine warmup with lr=3e-4"
```

## Attribution notes

- **Primary source:** Three-file split (`prepare.py`, `train.py`, `program.md`), fixed 5-minute experiment budget, `results.tsv` ledger, and git keep-or-revert ratchet come directly from [github.com/karpathy/autoresearch](https://github.com/karpathy/autoresearch).
- **Implementation:** `guard-readonly-eval.mjs`, `ratchet-step.sh`, `.claude/settings.json`, and `.codex/config.toml` are drop-in Harnessbook implementations that enforce the read-only evaluator boundary mechanically and generalize the loop to any numeric metric.

## Trade-offs

- The ratchet loop only works when you have a fast, deterministic, scalar metric that cannot be trivially overfit.
- Auto-reverting regressions keeps git history spotless, so always record failed hypotheses in `results.tsv` to stop the agent from retrying the same dead end.
