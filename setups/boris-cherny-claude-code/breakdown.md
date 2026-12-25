# Cloud Projects, Auto Mode, Routines & Minimal CLAUDE.md (Dec 2026)

> **Provenance:** `hybrid` (workflow from Boris Cherny's Dec 23, 2026 thread; runnable Claude Code package implemented here)  
> **Primary Source:** [Boris Cherny — "This is how I use Claude Code today" (Dec 23, 2026)](https://x.com/bcherny/status/2135821781680509089)  
> **Previous Iteration:** [Jan 2026 local-terminal setup thread](https://x.com/bcherny/status/2007179832300581177)

## Why This Setup Stands Out

Between January and December 2026, Boris Cherny's own Claude Code workflow shifted dramatically: away from juggling 5 numbered local terminal tabs and long `CLAUDE.md` manuals toward **cloud-first Projects (~95% of work)**, **Auto Mode by default**, **scheduled Autonomous Routines**, **context minimalism** (tiny `CLAUDE.md` + path-scoped `.claude/rules/` + concise `docs/` principles), and **outcome/metric-driven goals** instead of step-by-step micromanagement.

## What You Get in `files/` (Ready to Drop Into a Repo)

- `CLAUDE.md` — minimal (<25 lines) root entrypoint referencing `docs/` principles and verification commands.
- `.claude/rules/{code-quality.md, verification.md}` — path-scoped rules loaded only when touching matching directories (`src/**`, `apps/**`, `tests/**`).
- `docs/{PRODUCT.md, SECURITY.md}` — dedicated principles and human-checkpoint safety boundaries.
- `.claude/commands/{routine-dead-code.md, routine-fuzz.md}` + `.github/workflows/claude-weekly-routine.yml` — autonomous routines for dead-code cleanup, doc drift, and fuzz/crash hunting.
- `.claude/commands/{optimize-metric.md, explain-codebase.md}` — metric-driven optimization loop (*"CI P90 < 5 min"*, *"page load < 500ms"*) and whiteboard architecture walkthroughs with Mermaid diagrams.
- `.mcp.json` — project MCP setup wiring `@playwright/mcp` for real browser end-to-end verification.
- `.claude/agents/{verify-app.md, code-simplifier.md}` + `.claude/commands/commit-push-pr.md` — isolated verification, cleanup, and PR shipping.
- `.claude/settings.json` + `scripts/auto-format.mjs` + `.github/workflows/{claude-pr-review.yml, claude-pr-memory.yml}` — deny guardrails for secrets/destructive commands, deterministic `PostToolUse` formatting, and automated PR reviews.

## How the Loop Works

1. **Frame the outcome, not every step** — Give Claude a clear goal or measurable target (including "too hard" tasks that push frontier reasoning).
2. **Execute autonomously in Auto Mode** — Run inside a cloud Project / coordinator session with Auto Mode classifier guardrails, reserving human intervention for irreversible checkpoints.
3. **Verify ruthlessly end-to-end** — Run `verify-app` against real execution surfaces (tests, build, app smoke flows) and measure before/after metrics on optimizations.
4. **Automate maintenance with Routines** — Let scheduled weekly routines prune dead code, obsolete tests, and stale docs in small reviewable PRs.

## Evidence & Attribution Notes

- All 2026 workflow shifts (cloud Projects, Auto Mode, scheduled Routines, lean `CLAUDE.md` + `.claude/rules/` + `docs/PRODUCT.md`/`SECURITY.md`, less prescriptive prompts, metric-driven optimizations, automated reviews, explanatory artifacts) come from Boris Cherny's December 23, 2026 X thread (`2135821781680509089`).
- All files in `files/` are explicitly marked `origin: implementation` — runnable Claude Code configs operationalizing those practices without fabricating Anthropic's private internal files.

## Trade-offs & When to Use

- **Works best for:** Teams using modern frontier models with solid automated test/CI surfaces who want high autonomy without bloated prompt files.
- **Less suited for:** Repositories with zero tests or verification surfaces—Auto Mode and autonomous routines require real checks to stay safe.
