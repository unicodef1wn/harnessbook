---
name: doc-gardening
description: >
  Periodic anti-entropy pass that audits AGENTS.md, docs/, and active execution
  plans for drift against the actual codebase and opens focused cleanup fixes.
---

# Doc-Gardening Workflow

Run this pass periodically (or after major feature merges) to prevent
documentation rot and keep the repository legible for future Codex sessions.

## Checklist
1. **Run the structural linter first:**
   Execute `node scripts/lint-arch.mjs` and note any line-limit or broken-link
   violations in `AGENTS.md`.
2. **Audit `AGENTS.md`:**
   - Confirm it stays concise (under 120 lines) and acts strictly as a map.
   - Move any newly accumulated prose rules into dedicated files under `docs/`.
3. **Audit `docs/ARCHITECTURE.md` vs `src/`:**
   - Check that every top-level directory in `src/` is documented in
     `docs/ARCHITECTURE.md` and covered by `scripts/lint-arch.mjs`.
4. **Audit `docs/exec-plans/active/`:**
   - Flag any active plan whose work is already merged and move it to
     `docs/exec-plans/completed/`.
   - Flag stale/abandoned plans in `docs/exec-plans/tech-debt-tracker.md`.
5. **Audit `docs/exec-plans/tech-debt-tracker.md`:**
   - Remove items that were already resolved in the codebase.

## Output
- Keep doc-gardening diffs small and strictly scoped to docs, plans, and
  `AGENTS.md` (do not mix feature edits into a gardening PR).
- Re-run `node scripts/lint-arch.mjs` and confirm exit code 0 before handoff.
