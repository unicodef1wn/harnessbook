# Engineering Workflow (Two-Context Spec + Parallel Worktrees)

Work at inference speed with minimal context tax. Prefer direct CLI tools and small subsystem docs (`docs/*.md`) over heavy MCP integrations.

## Two-Context Split

1. **Context 1 (Spec):** When asked to design or plan (`/spec`), read only the relevant files and `docs/*.md`, resolve ambiguities, and write a concise `docs/spec.md` with:
   - Goal and explicit non-goals
   - Files expected to change
   - Exact CLI verification commands
2. **Context 2 (Ship):** When executing (`/ship`), treat `docs/spec.md` as the source of truth. Do not expand scope or refactor unrelated modules.

## Parallel Worktree Rules

- Stay strictly inside the current git worktree root. Never modify sibling worktrees or run destructive git commands (`reset --hard`, `clean -fd`, `push --force`).
- Keep terminal/VibeTunnel tab titles informative when switching phases (`vt title "<task>: <status>"` if `vt` is installed).
- Prefer fast, targeted CLI checks (single test file, typecheck, lint) during iteration, then run the full `VERIFY_CMD` before finishing.

## Code Hygiene

- Match existing project conventions and reuse local helpers.
- Never leave conflict markers, debug logs, or temporary scratch files behind.
- End every completed turn with a brief summary: files changed, verification command run, and any remaining risk.
