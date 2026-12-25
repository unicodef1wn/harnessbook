---
description: Phase 2 (Plan) — Turn a reviewed research artifact into a phased, verifiable implementation plan
---

Execute **Phase 2 (Plan)** using: `$ARGUMENTS`

1. Read the referenced research file under `thoughts/research/` (and only the
   specific source files needed to verify exact signatures/types).
2. Write a concrete, phased implementation plan to
   `thoughts/plans/<YYYY-MM-DD>-<slug>.md` with:
   - **Goal & Explicit Non-Goals**
   - **Phases (1..N):** Each phase lists exact files to edit/create and specific
     code-level changes.
   - **Success Criteria per Phase:** Split into **Automated Verification**
     (exact test/typecheck/lint commands) and **Manual Verification** (observable
     behavior to check).
3. **Stop after writing the plan.** Do NOT edit production code until the human
   reviews and approves the plan. Recommend starting Phase 3 in a fresh context
   (`/clear` -> `/implement thoughts/plans/<file>.md`).
