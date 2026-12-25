# AGENTS.md

Keep this file concise and focused on repository facts Codex cannot infer from code.

## Repository Map

- `src/` — Application source code.
- `tests/` — Automated unit and integration tests.
- `docs/` — Architecture notes and design decisions.
- `.codex/skills/` — Progressive-disclosure skills with bundled helper scripts.

## Profiles & Tooling

- Default session: `codex` (`workspace-write`, `on-request`, network disabled, multi-agent `max_threads=4`).
- Fast local edits: `codex --profile fast` (`low` reasoning + `auto_review`).
- Hard bugs / architecture: `codex --profile deep` (`high` reasoning).
- Read-only PR audit: `codex --profile review` (`read-only`, `never`).
- Check active config layers with `codex doctor` or `/debug-config`; inspect MCP servers with `/mcp`.

## Verification Commands

Run these before concluding any code change:

```bash
pnpm test
pnpm typecheck
pnpm lint
```

## Working Rules

- Inspect relevant files and existing callers before editing.
- Keep diffs tightly scoped; never reformat or refactor unrelated code.
- Reproduce bugs with a failing command (`bugfix-triage` skill) before editing production code.
- Never weaken assertions, skip failing tests, or silence type errors.
- If a task requires network access, secrets, or edits outside the workspace, stop and ask.

## Project Skills

- `pr-review` — Read-only diff review backed by `.codex/skills/pr-review/scripts/collect-diff.mjs`.
- `bugfix-triage` — Reproduction-first debugging backed by `.codex/skills/bugfix-triage/scripts/capture-repro.mjs`.
