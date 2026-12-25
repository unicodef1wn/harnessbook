---
description: "Context 2: execute docs/spec.md autonomously in an isolated worktree and verify via CLI."
---

# Context 2: Execute `docs/spec.md`

Optional focus slice: `$ARGUMENTS`

1. Read `docs/spec.md` and check `git status` and `git branch --show-current`.
2. If `vt` is installed, set the tab title to reflect the active branch and task.
3. Implement only the checklist items in `docs/spec.md` (or the requested slice if `$ARGUMENTS` is provided).
4. Run the verification commands listed in `docs/spec.md` (and `VERIFY_CMD` if set). Fix all failures before finishing.
5. Check off completed items in `docs/spec.md` and report:
   - Modified files
   - Exact verification commands run and their results
   - Any open follow-up items
