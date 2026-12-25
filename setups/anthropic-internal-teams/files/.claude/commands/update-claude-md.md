# /update-claude-md

Capture durable lessons from the current session into `CLAUDE.md` without bloating it.

## Rules

1. Review what slowed the session down: non-obvious commands, hidden invariants, flaky test workarounds, or architectural pitfalls.
2. Propose only durable, repo-wide bullets—skip one-off task notes.
3. Remove or merge any outdated rules in `CLAUDE.md` so the file stays well under 150 lines.
4. Show the exact diff of `CLAUDE.md` for quick human approval.
