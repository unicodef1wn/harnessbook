---
description: "Context 1: draft a tight docs/spec.md with scope, non-goals, and CLI verification commands."
---

# Context 1: Draft `docs/spec.md`

Target request: `$ARGUMENTS`

1. Inspect only the files and `docs/*.md` subsystem notes directly related to the request.
2. Identify key edge cases and concrete existing interfaces before proposing changes.
3. Write or update `docs/spec.md` keeping it under 80 lines with these sections:
   - **Goal** (1-3 sentences)
   - **Non-goals** (explicitly what Context 2 must not touch)
   - **Files to touch** (concrete paths)
   - **Implementation checklist** (checkbox list of small steps)
   - **Verification commands** (exact CLI commands to run)
4. Do not implement production code in this step. Stop once `docs/spec.md` is ready for a clean Context 2 worker.
