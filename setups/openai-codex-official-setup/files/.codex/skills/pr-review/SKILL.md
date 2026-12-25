---
name: pr-review
description: Read-only code review of the current branch diff focusing on correctness, regressions, secret leaks, edge cases, and missing tests.
---

# PR Review Skill

Review the current branch changes without modifying files (ideal under `codex --profile review`).

## Steps

1. Run the bundled diff collector to get an exact, compact summary and secret/conflict scan:
   ```bash
   node .codex/skills/pr-review/scripts/collect-diff.mjs main
   ```
2. Read the surrounding context of every modified function to check callers, invariants, and error paths.
3. Check for:
   - Behavioral regressions or unhandled edge cases.
   - Missing, skipped, or weakened test assertions.
   - Unintended scope creep, dead code, or hardcoded secrets/tokens.
4. Report findings ordered by severity (`critical`, `high`, `medium`, `low`) with exact `file:line` references and concrete fixes.
5. If no issues are found, state exactly which files and invariants were checked and call out any untested paths.
