# Anthropic Internal Teams Full Stack (Worktrees + Path-Scoped Rules + Hooks + Isolated Security Reviewer)

- **Author / Team:** Anthropic Internal Teams (Engineering, Security, Data Infrastructure, Data Science)
- **Primary Sources:** [How Anthropic teams use Claude Code](https://www.anthropic.com/news/how-anthropic-teams-use-claude-code), [Claude Code Docs](https://code.claude.com/docs)
- **Tool:** `claude-code`
- **Orchestration Pattern:** `parallel-worktrees`

## Why This Setup Matters

This harness combines the internal team practices from Anthropic's report with the full 2026 Claude Code configuration stack (13 drop-in files, zero runtime npm dependencies):

1. **Native Worktree Isolation (`.worktreeinclude` + `scripts/worktree-spawn.sh`):** Bridges `.env.example`, `.nvmrc`, and `.claude/settings.local.json` automatically into ephemeral `claude --worktree` sessions so parallel tasks never collide.
2. **Deterministic Blocking Hooks (`.claude/settings.json`):**
   - `PreToolUse` (`scripts/guard-infra-bash.mjs`): parses tool `stdin` JSON and exits `2` on mutating `terraform apply/destroy`, `kubectl delete/apply`, destructive SQL (`DROP TABLE`, `TRUNCATE`), or `git push --force` / `reset --hard`.
   - `Stop` (`scripts/check-worktree-clean.mjs`): exits `2` if untracked secret files (`.env`, `*.pem`, `*.key`) or unresolved merge conflict markers are left behind.
3. **Path-Scoped Rules (`.claude/rules/`):** `infra-and-migrations.md` and `auth-and-security.md` stay out of context until Claude actually touches matching globs (`infra/**`, `**/*.tf`, `src/auth/**`).
4. **Isolated Security Reviewer (`.claude/agents/infra-security-review.md`):** Uses `disallowedTools: Write, Edit, NotebookEdit`, `permissionMode: plan`, `isolation: worktree`, and `memory: project` to audit sensitive diffs in isolation while compounding security invariants over time.
5. **Living Workflow Commands + MCP:** `/interview`, `/checkpoint`, `/update-claude-md`, and `.mcp.json` (Context7 + GitHub HTTP MCP).

## How to Use

1. Copy `files/` into your repository root and make `scripts/worktree-spawn.sh` executable (`chmod +x scripts/worktree-spawn.sh`).
2. Set `GITHUB_PAT` in your shell if you want the GitHub MCP server active.
3. Start isolated parallel work with `claude --worktree` (or `./scripts/worktree-spawn.sh <task-slug>`).

## Attribution Notes

Tagged `reconstructed` at the setup level and `implementation` on each file: the workflow habits come directly from Anthropic's public internal teams report, operationalized using documented 2026 Claude Code primitives.

## Trade-Offs

- **Pros:** Full defense-in-depth (permissions + exit-2 hooks + isolated read-only subagent + path-scoped rules) while keeping root `CLAUDE.md` under 30 lines.
- **Cons:** Opinionated against direct infra mutations from the CLI; adjust `scripts/guard-infra-bash.mjs` if your team intentionally runs staging applies inside agent sandboxes.
