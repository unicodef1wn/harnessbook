# Official Codex CLI Production Setup (Config Profiles + MCP + Multi-Agent + Scripted Skills)

- **Author / Team:** OpenAI Codex Team
- **Primary Sources:** [openai/codex](https://github.com/openai/codex), [Codex CLI Docs](https://developers.openai.com/codex/)
- **Tool:** `codex`
- **Orchestration Pattern:** `single-agent-loop`

## Why This Setup Matters

This is a production-ready Codex CLI baseline using the full 2026 Codex configuration surface instead of barebones defaults:

1. **Hierarchical `AGENTS.md` + `AGENTS.override.md`:** Shared team conventions live in `AGENTS.md`, while temporary module-scoped overrides live in an untracked `AGENTS.override.md`.
2. **4 Purpose-Built `.codex/config.toml` Profiles:**
   - Default: `workspace-write`, `on-request`, `network_access = false`, `model_reasoning_effort = "medium"`.
   - `codex --profile fast`: `low` reasoning + `approvals_reviewer = "auto_review"` for snappy local loops.
   - `codex --profile deep`: `high` reasoning for complex bugs and architecture.
   - `codex --profile review`: strict `read-only` + `approval_policy = "never"` for PR audits.
   - `codex --profile ci`: unattended `workspace-write` for ephemeral containers.
3. **Native Multi-Agent Bounds + MCP Servers:** Caps concurrent subagents (`[agents] max_threads = 4`, `max_depth = 2`) and wires `context7` (live docs) and `github` (env-token HTTP MCP) directly into `config.toml`.
4. **Script-Backed Progressive Skills (`.codex/skills/`):** Codex only loads YAML frontmatter at startup, then invokes real zero-dependency helper scripts (`collect-diff.mjs` for automated secret/skipped-test/conflict scans, `capture-repro.mjs` for bounded failing-command snapshots) when a skill triggers.

## How to Use

1. Copy `files/` into your repository root.
2. Trust the project directory when Codex prompts, then run `codex doctor` to confirm active layers.
3. Set `GITHUB_PAT` in your environment if you want the GitHub MCP server active (or remove `[mcp_servers.github]` from `.codex/config.toml`).
4. Add `AGENTS.override.md` to `.gitignore` if you use local overrides.

## Attribution Notes

All files under `files/` are tagged `implementation`: they operationalize OpenAI Codex's documented 2026 configuration schema, MCP integration, and skill+scripts architecture without copying private prompts or hardcoding unstated models.

## Trade-Offs

- **Pros:** Covers the full Codex CLI surface (profiles, sandbox, multi-agent caps, MCP, scripted skills) with zero runtime npm dependencies.
- **Cons:** Does not enforce custom `src/` layer import graphs — pair with `openai-harness-engineering-codex` (`scripts/lint-arch.mjs`) if you need mechanical architecture linting.
