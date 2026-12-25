# Frequent Intentional Compaction (Research -> Plan -> Implement)

> **Provenance:** `hybrid` (workflow from Dex Horthy / HumanLayer; runnable Claude Code package implemented here)  
> **Primary Source:** [Advanced Context Engineering for Coding Agents — HumanLayer](https://github.com/humanlayer/advanced-context-engineering-for-coding-agents)

## Why This Setup Stands Out

On large brownfield codebases, coding agents degrade once noisy search results
and half-baked iterations fill the context window ("the dumb zone"). Dex Horthy
(HumanLayer) popularized **Frequent Intentional Compaction**: instead of letting
auto-compaction summarize a messy session, split work into **Research -> Plan ->
Implement**, offload noisy searches to read-only subagents, persist compact
Markdown artifacts under `thoughts/`, and reset context (`/clear`) between
phases so the agent always runs in the <40% "smart zone".

## What You Get in `files/` (Ready to Drop Into a Repo)

- `CLAUDE.md` — concise RPI constitution and context-budget rules.
- `.claude/agents/{codebase-locator.md, codebase-analyzer.md}` — read-only
  subagents that keep raw grep/file reads out of the main context window.
- `.claude/commands/{research.md, plan.md, implement.md}` — `/research`,
  `/plan`, and `/implement` slash commands implementing the 3-phase loop with
  explicit human review checkpoints and per-phase verification gates.
- `thoughts/README.md` — layout for `thoughts/research/` and `thoughts/plans/`.

## How the Loop Works

1. **`/research <topic>`** — Dispatches `codebase-locator` and
   `codebase-analyzer` in parallel, then writes a short, factual brief with
   `file:line` citations to `thoughts/research/<date>-<slug>.md`. Human reviews
   and corrects any bad assumptions before moving on.
2. **`/clear` -> `/plan thoughts/research/<file>.md`** — Starts in a fresh
   context window and writes a phased implementation plan to
   `thoughts/plans/<date>-<slug>.md` with explicit automated and manual
   verification criteria per phase. Human reviews the plan before code is written.
3. **`/clear` -> `/implement thoughts/plans/<file>.md`** — Executes one phase at
   a time, runs each phase's automated checks, checks off completed items in the
   plan file, and pauses if codebase reality contradicts the plan.

## Evidence & Attribution Notes

- The RPI phases, Frequent Intentional Compaction (<40% smart-zone context),
  read-only locator/analyzer subagents, and `thoughts/` artifact pattern come
  from HumanLayer's `advanced-context-engineering-for-coding-agents` repository
  and Dex Horthy's AI Engineer talks.
- All files under `files/` are clean, standalone Claude Code implementations
  marked `origin: implementation`.

## Trade-offs & When to Use

- **Works best for:** Medium-to-large brownfield codebases where diving straight
  into edits leads to wrong assumptions and bloated context windows.
- **Less suited for:** Trivial 5-line fixes where writing separate research and
  plan files adds unnecessary ceremony.
