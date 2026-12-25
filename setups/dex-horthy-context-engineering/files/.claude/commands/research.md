---
description: Phase 1 (Research) — Explore via read-only subagents and write a compacted research artifact
---

Execute **Phase 1 (Research)** for: `$ARGUMENTS`

1. Dispatch `codebase-locator` and `codebase-analyzer` in parallel to map the
   relevant files and trace exact current behavior—keep noisy raw searches out
   of this main context window.
2. Synthesize their findings into a concise, factual document at
   `thoughts/research/<YYYY-MM-DD>-<slug>.md` containing:
   - **Question / Scope**
   - **Key Files (`file:line`)**
   - **Current Architecture & Data Flow**
   - **Constraints, Risks & Open Questions**
3. **Stop after writing the research file.** Ask the human to review and correct
   any factual misunderstandings before running `/clear` and `/plan`.
