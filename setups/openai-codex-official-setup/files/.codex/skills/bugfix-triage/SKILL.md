---
name: bugfix-triage
description: Reproduction-first debugging workflow that captures a deterministic failing repro before tracing callers and applying the smallest verified fix.
---

# Bugfix Triage Skill

Follow this sequence for every bug report or failing test.

## Steps

1. **Capture deterministic repro first:** Run the failing test or command through the bundled repro helper before editing any production file:
   ```bash
   node .codex/skills/bugfix-triage/scripts/capture-repro.mjs -- <failing-command>
   ```
2. **Trace root cause:** Inspect all callers and shared helpers involved—never patch only the symptom.
3. **Minimal fix:** Apply the smallest complete change that preserves valid sibling behavior.
4. **Verify:** Re-run the exact same `capture-repro.mjs` command to confirm `exit 0`, then run the full test/typecheck suite.
5. **Report:** Include root cause, exact files changed, and before/after exit codes.
