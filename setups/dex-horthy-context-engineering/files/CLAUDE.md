# CLAUDE.md — Frequent Intentional Compaction (RPI)

This repository uses the **Research -> Plan -> Implement (RPI)** workflow to
keep agent context inside the high-signal "smart zone" (<40% context window)
on complex codebases.

## Core Principles
1. **Context quality is the bottleneck.** Do not dump raw search outputs or long
   file reads into the main session. Delegate exploration to read-only
   subagents (`codebase-locator`, `codebase-analyzer`).
2. **Highest human leverage is upstream.** A bad line of research creates 100
   bad lines of plan; a bad line of plan creates 1,000 bad lines of code.
   Always pause for human review after `/research` and `/plan`.
3. **Compact intentionally between phases.** Persist distilled findings under
   `thoughts/research/` and `thoughts/plans/`, then start the next phase in a
   fresh context window (`/clear`) reading only the compacted artifact.

## Commands & Subagents
- `/research <topic>` — Explore codebase via subagents -> write `thoughts/research/<date>-<slug>.md`
- `/plan <research-file>` — Draft phased implementation plan -> write `thoughts/plans/<date>-<slug>.md`
- `/implement <plan-file>` — Execute plan one phase at a time with explicit verification gates
- Subagents: `.claude/agents/codebase-locator.md`, `.claude/agents/codebase-analyzer.md`
