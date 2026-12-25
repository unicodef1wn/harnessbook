# Harness Engineering with Codex (AGENTS.md Map + Structural Linter + Skills)

> **Provenance:** `hybrid` (workflow from OpenAI Engineering; runnable files implemented for Codex CLI)  
> **Primary Source:** [Harness engineering: leveraging Codex in an agent-first world — Ryan Lopopolo, OpenAI](https://openai.com/index/harness-engineering/)

## Why This Setup Stands Out

OpenAI's engineering team shipped ~1M lines of production code across ~1,500 PRs in five months using Codex with zero manually written lines. The key insight is that scaling autonomous coding is not about longer prompts—it is **harness engineering**: keeping `AGENTS.md` tiny (~60–100 lines) as a progressive-disclosure map into `docs/`, tracking multi-step work in `docs/exec-plans/`, running periodic **doc-gardening** passes against entropy, and **mechanically enforcing architectural boundaries** with custom linters that print remediation instructions directly in error output.

## What You Get in `files/` (Ready to Drop Into a Repo)

Copy the contents of `files/` into any Node/TypeScript repository:
- `AGENTS.md` — concise ~60-line map pointing Codex to verification commands, `docs/`, and project skills.
- `.codex/config.toml` — valid Codex CLI project configuration (`workspace-write`, `on-request`, plus `readonly` and `gardener` profiles).
- `scripts/lint-arch.mjs` — **zero-dependency Node ESM structural linter** that verifies:
  1. `AGENTS.md` stays under 120 lines;
  2. every backticked `docs/...` path in `AGENTS.md` exists on disk;
  3. imports inside `src/` flow strictly forward (`types -> config -> repo -> service -> runtime -> ui`) and respect `providers/` boundaries;
  4. every failure prints a concrete `Remediation:` line so Codex can fix it in the same loop.
- `docs/ARCHITECTURE.md`, `docs/exec-plans/{TEMPLATE.md, tech-debt-tracker.md, active/, completed/}` — ready-to-use system-of-record layout.
- `.codex/skills/exec-plan/SKILL.md` and `.codex/skills/doc-gardening/SKILL.md` — reusable Codex skills for structured execution and anti-entropy cleanup.

## How the Loop Works

1. **Steer** — Human specifies the task and points Codex to the relevant spec.
2. **Orient & Plan** — Codex reads `AGENTS.md` → `docs/ARCHITECTURE.md` and creates an active plan in `docs/exec-plans/active/<date>-<slug>.md` via the `exec-plan` skill.
3. **Execute** — Codex implements changes and tests while respecting forward-only layer boundaries.
4. **Verify & Self-Correct** — `pnpm test`, `pnpm typecheck`, and `node scripts/lint-arch.mjs` run; any architectural violation outputs an inline `Remediation:` instruction that feeds directly back into Codex.
5. **Review & Archive** — Human reviews the PR; Codex moves the finished plan to `docs/exec-plans/completed/`.
6. **Garden** — Periodically run Codex with the `gardener` profile and `doc-gardening` skill to catch stale docs, dead links, and orphaned plans.

## Evidence & Attribution Notes

- All architectural concepts (`AGENTS.md` as a ~100-line map, `docs/` as system of record, `exec-plans/active/` & `completed/`, `tech-debt-tracker.md`, `doc-gardening`, and mechanical linter enforcement) come from Ryan Lopopolo's February 2026 OpenAI post.
- OpenAI did not open-source the internal product repo; every file in `files/` is explicitly marked `origin: implementation` — a runnable Codex implementation built to operationalize those exact mechanisms without fabricating internal OpenAI prompts.

## Trade-offs & When to Use

- **Works best for:** Active TS/JS repositories with multiple layers/modules where high-velocity agent coding would otherwise cause architectural drift and stale docs.
- **Less suited for:** Single-file scripts or throwaway prototypes where layer enforcement adds unnecessary structure.
