# CLAUDE.md — Parallel Worktrees & Living Memory

Keep this file short. Path-scoped rules live in `.claude/rules/` and load automatically when relevant files are touched.

## Core Workflow

1. **Isolate concurrent work:** Run each independent task in its own git worktree (`claude --worktree` or `./scripts/worktree-spawn.sh <task-slug>`). `.worktreeinclude` bridges local templates automatically.
2. **Scope before editing:** For broad or ambiguous goals, run `/interview` to surface constraints, edge cases, and verification criteria first.
3. **Checkpoint before big loops:** Run `/checkpoint` to commit a clean baseline before large refactors or autonomous test-fix cycles.
4. **Verify before handoff:** Run project tests, typecheck, and delegate any auth/infra/migration diff to `infra-security-review` (isolated read-only worktree).
5. **Compound at session end:** Run `/update-claude-md` to fold durable repo gotchas into `CLAUDE.md` or `.claude/rules/`.

## Repository Commands

```bash
pnpm test
pnpm typecheck
pnpm lint
```

## Guardrails

- Deterministic hooks in `.claude/settings.json` block mutating Terraform/kubectl/destructive SQL (`guard-infra-bash.mjs`) and check worktree hygiene on stop (`check-worktree-clean.mjs`).
- Keep `CLAUDE.md` concise (under 150 lines); move domain specifics into path-scoped `.claude/rules/*.md`.
