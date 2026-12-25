# 4 Behavioral Guardrails + Mechanical Surgical Hooks (Karpathy Rules)

- **Author:** Andrej Karpathy (`@karpathy`)
- **Primary Sources:** [Andrej Karpathy on X](https://x.com/karpathy), [Community guidelines repo](https://github.com/forrestchang/andrej-karpathy-skills)
- **Tools:** `claude-code`, `codex`
- **Orchestration Pattern:** `single-agent-loop`

## Why This Setup Matters

Markdown rules alone fade over long sessions. This setup pairs Andrej Karpathy's 4 behavioral principles with **deterministic blocking hooks** so coding agents physically cannot drift into repo-wide formatting churn, lockfile edits, or 1,000-line unrequested refactors:

1. **Think Before Coding & Simplicity First (`CLAUDE.md` / `AGENTS.md`):** ~35-line behavioral governor keeping turn-1 context tiny while forcing explicit assumptions and minimal code.
2. **PreToolUse Surgical Guard (`.claude/settings.json` + `scripts/guard-surgical.mjs`):** Parses Claude Code's `stdin` JSON tool payload and exits with code `2` (hard block + remediation feedback) if the agent tries to run repo-wide formatters (`prettier --write .`, `eslint --fix .`), touch lockfiles or `.env*`, or run destructive git commands.
3. **Stop-Hook Diff-Scope Gate (`scripts/check-diff-scope.mjs --hook`):** Runs automatically before Claude Code finishes a turn (and manually in Codex) to flag diffs exceeding 10 files or 300 changed lines.
4. **Strict Codex Sandbox (`.codex/config.toml`):** Locks Codex to `workspace-write`, `on-request`, `network_access = false`, `model_reasoning_effort = "high"`, plus a read-only `audit` profile.

## How to Use

1. Copy `files/` into your repository root.
2. Claude Code automatically loads `CLAUDE.md` and enforces `.claude/settings.json` hooks on every tool call and stop event.
3. Codex automatically loads `AGENTS.md` and `.codex/config.toml`; run `node scripts/check-diff-scope.mjs` before opening a PR (override thresholds via `--max-files=15 --max-lines=500` for intentional refactors).

## Attribution Notes

Tagged `reconstructed` at the setup level and `implementation` on each file: the four principles come from Andrej Karpathy's public observations on LLM coding behavior, while the configs and zero-dependency blocking hooks are runnable implementations built for Harnessbook.

## Trade-Offs

- **Pros:** Enforces surgical discipline mechanically instead of relying on prompt compliance; works across both Claude Code and Codex with zero npm dependencies.
- **Cons:** Intentionally rejects large single-turn refactors until you raise thresholds or split commits.
