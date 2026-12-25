---
name: exec-plan
description: >
  Create, maintain, and close structured execution plans under
  docs/exec-plans/ for multi-file or multi-session Codex tasks.
---

# Execution Plan Workflow

Use this skill whenever a task touches more than 3 files, spans multiple
sessions, or introduces architectural changes.

## 1. Create an Active Plan
1. Read `docs/ARCHITECTURE.md` and `docs/exec-plans/TEMPLATE.md`.
2. Create `docs/exec-plans/active/<YYYY-MM-DD>-<slug>.md` from the template.
3. Explicitly fill in **Goal**, **Non-Goals**, **Affected Layers**,
   **Step-by-Step Checklist**, and **Verification Criteria** before editing code.

## 2. Execute Incrementally
1. Work through the checklist in order, checking off completed steps in the plan
   file as you go.
2. After each meaningful step, run `node scripts/lint-arch.mjs` along with the
   relevant tests and typechecks.
3. Record unexpected constraints or shortcuts in **Decision Log & Surprises** and
   mirror any deferred debt into `docs/exec-plans/tech-debt-tracker.md`.

## 3. Close the Plan
Before reporting completion:
1. Verify every checklist item is checked and all verification commands exit 0.
2. Update any affected docs under `docs/` (including `docs/ARCHITECTURE.md` if
   boundaries changed).
3. Change **Status** to `completed` and move the file from
   `docs/exec-plans/active/` to `docs/exec-plans/completed/`.
