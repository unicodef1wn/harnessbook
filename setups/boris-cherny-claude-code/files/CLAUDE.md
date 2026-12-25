# CLAUDE.md

Keep this file minimal. Put detailed principles in `docs/` and scoped rules in
`.claude/rules/`. Delete any rule the model no longer needs.

## Principles (Read on Demand)
- Product & UX principles: `docs/PRODUCT.md`
- Security & safety invariants: `docs/SECURITY.md`

## Verification Surface
Before finishing any task, verify end-to-end (never rely on code reading alone):
- Typecheck: `pnpm typecheck`
- Tests: `pnpm test`
- End-to-end / app smoke check: `pnpm test:e2e`

## Operating Defaults
- Prefer outcome-driven goals over step-by-step micromanagement.
- Delegate independent research, cleanup, and verification to parallel subagents.
- When tagged as `@claude` on a PR, keep rules concise—prefer updating `docs/`
  or `.claude/rules/` over bloating this file.
