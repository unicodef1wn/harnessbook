---
description: Phase 3 (Implement) — Execute an approved plan one phase at a time with verification gates
---

Execute **Phase 3 (Implement)** for approved plan: `$ARGUMENTS`

1. Read the entire plan file under `thoughts/plans/`. If any phase is already
   checked off, resume from the first incomplete phase.
2. Implement **one phase at a time**:
   - Make the exact scoped edits for that phase.
   - Run every **Automated Verification** command listed for that phase.
   - Fix any failures before moving on.
3. Update the plan file by checking off completed items (`- [x]`).
4. If the codebase reality contradicts the plan, **stop and report the mismatch**
   instead of improvising silently.
5. If context usage grows heavy between phases, commit or pause cleanly and
   instruct the user to run `/clear` and re-run `/implement <plan-file>` to
   continue in a fresh smart-zone context.
