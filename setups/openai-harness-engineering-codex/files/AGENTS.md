# AGENTS.md

This file is the **entry-point map** for Codex (~80 lines max). Do not turn it into
an encyclopedia: keep durable specifications, plans, and architecture rules in `docs/`
and link to them from here.

## Verification Commands
Run these after every meaningful change and fix all failures before handoff:
- Install dependencies: `pnpm install`
- Unit & integration tests: `pnpm test`
- Typecheck: `pnpm typecheck`
- Architecture & doc-map lint: `node scripts/lint-arch.mjs`

## Repository Map (`docs/` = System of Record)
Read the relevant doc before editing code in that domain:
- Architecture & enforced layer boundaries: `docs/ARCHITECTURE.md`
- Execution plan template (for multi-step work): `docs/exec-plans/TEMPLATE.md`
- Active execution plans: `docs/exec-plans/active/`
- Completed execution plans: `docs/exec-plans/completed/`
- Technical debt & entropy tracker: `docs/exec-plans/tech-debt-tracker.md`

## Layering Invariant (Mechanically Enforced)
Code under `src/` must flow strictly forward along this dependency order:

```text
types -> config -> repo -> service -> runtime -> ui
```

Cross-cutting integrations (logging, telemetry, external adapters) live under
`src/providers/` and may be imported only where explicitly allowed by
`docs/ARCHITECTURE.md`. Violations fail `node scripts/lint-arch.mjs` with
remediation instructions.

## Working Rules
1. **Plan before multi-file edits.** For any task spanning >3 files or multiple
   sessions, create an active execution plan in `docs/exec-plans/active/<slug>.md`
   using the `exec-plan` skill (`.codex/skills/exec-plan/SKILL.md`).
2. **Never bypass structural linters.** If `node scripts/lint-arch.mjs` fails,
   follow its remediation message and move logic to the proper layer. Never
   silence or delete an architecture check without an explicit PR note.
3. **Keep `docs/` in sync in the same PR.** If you add a module, change a layer
   boundary, or complete a plan, update `docs/` and move finished plans to
   `docs/exec-plans/completed/`.
4. **Verify end-to-end before handoff.** Do not declare a task done until tests,
   typecheck, and `node scripts/lint-arch.mjs` exit 0. Report exact command
   outcomes in your final summary.
5. **Run doc-gardening periodically.** Use `.codex/skills/doc-gardening/SKILL.md`
   to detect stale docs, dead links, and orphaned execution plans.

## Available Project Skills
- `.codex/skills/exec-plan/SKILL.md` — Create, track, and close execution plans.
- `.codex/skills/doc-gardening/SKILL.md` — Audit docs/ and AGENTS.md for drift.
