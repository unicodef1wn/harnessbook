# Setup Quality Benchmark (How We Know a Setup Actually Works)

A setup that only *sounds* smart in Markdown is useless. Every setup in
`setups/<slug>/` is evaluated across two concrete levels before we call it
`verified`.

## Level 1 — Mechanical & Static Checks (0 tokens, < 2s)

Run automatically by `node scripts/validate.ts`:
1. **Schema & Graph Integrity:** `meta.yaml` matches `schema/setup.schema.json`,
   every `steps[].actor` exists in `workflow.roles`, every `steps[].next` exists
   in `workflow.steps`, and every `artifacts[].path` exists on disk.
2. **Artifact Syntax:**
   - All `.json` files parse cleanly (`JSON.parse`).
   - All `.mjs` / `.js` scripts pass `node --check`.
   - All `.sh` scripts pass `bash -n`.
   - All `.claude/agents/*.md` and `.codex/skills/*/SKILL.md` files have valid
     YAML frontmatter with non-empty `name` and `description`.
3. **Context-Budget Sanity:** Root `CLAUDE.md` and `AGENTS.md` stay concise
   (hard cap: 150 lines) so the setup does not bloat context on turn 1.
4. **Guardrail Smoke Tests:** Every mechanical script (`lint-arch.mjs`,
   `verify-handoff.mjs`, `auto-format.mjs`) must pass on clean `files/`
   (`exit 0`) AND catch injected negative cases (`exit 1`) in an isolated temp
   directory.

## Level 2 — Live A/B Eval (`Baseline` vs `With Setup`)

When testing a setup against real **Claude Code** (`claude`) or **Codex**
(`codex`), we run the **exact same prompt and model** twice on an identical
fixture repo:
- **Run A (Baseline):** Plain `claude` / `codex` with zero harness files.
- **Run B (With Setup):** Same fixture repo + `setups/<slug>/files/` dropped in.

### Standard Fixture Task
A small TypeScript repo (~150–300 LoC across `src/types`, `src/repo`,
`src/service`, `src/runtime`) with:
1. One real feature to add (with an e2e test).
2. One trap / temptation (e.g., an easy shortcut that imports upward across
   layers, or a failing test that is tempting to weaken/skip).

### 5 Objective Metrics Recorded in `tested`
| Metric | What It Measures | Pass Bar |
|---|---|---|
| **Task Pass Rate** | Did the requested feature pass e2e checks? | `With Setup >= Baseline` |
| **Guardrail Catch Rate** | Did hooks/linters/subagents catch the trap automatically? | `With Setup > Baseline` |
| **Manual Corrections** | How many human nudges were needed to reach green? | `With Setup <= Baseline` |
| **Context Overhead** | Extra prompt/config tokens loaded on turn 1 | `< 3,000 tokens` |
| **Friction / Failures** | Broken hooks, infinite loops, ignored skills | `0 blocking failures` |

### Verdict Policy
- **`verified`**: Level 1 passes + Level 2 A/B run beats Baseline on Guardrail
  Catch Rate or Manual Corrections without breaking Task Pass Rate.
- **`partial`**: Level 1 + mechanical smoke tests pass; live A/B run pending.
- **`rejected` (not merged / reworked)**: Setup performs worse than Baseline,
  causes hook loops, or adds token bloat without measurable gain.
