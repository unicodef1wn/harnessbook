# Two-Agent Harness for Long-Running Coding Sessions

> **Provenance:** `hybrid` (architecture from Anthropic Engineering; runnable Claude Code package implemented here)  
> **Primary Source:** [Effective harnesses for long-running agents — Anthropic Engineering](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)

## Why This Setup Stands Out

Multi-session autonomous coding fails when agents try to one-shot an entire app, lose state across context windows, leave broken baselines, or delete/weaken failing tests to declare victory. Anthropic Engineering solved this with a two-agent shift-work architecture backed by `feature_list.json`, `claude-progress.txt`, and `init.sh`. This package turns that architecture into a ready-to-run Claude Code setup complete with subagents, a `/run-shift` command, and a **Stop-hook anti-tamper guard** that mechanically prevents test deletion.

## What You Get in `files/` (Ready to Drop Into a Repo)

Copy the contents of `files/` into your project:
- `CLAUDE.md` — concise harness constitution (boot ritual, 1 feature per shift, no test deletion, clean git handoff).
- `.claude/agents/initializer.md` — Session 1 subagent that scaffolds the project, writes `init.sh`, generates default-FAIL `feature_list.json`, initializes `claude-progress.txt`, and commits.
- `.claude/agents/coding-worker.md` — Sessions 2..N subagent that runs the boot ritual, fixes broken baselines first, implements and end-to-end verifies **one** feature, updates logs, and commits.
- `.claude/commands/run-shift.md` — `/run-shift` slash command routing automatically to `initializer` or `coding-worker`.
- `.claude/settings.json` + `scripts/verify-handoff.mjs` — **zero-dependency Stop hook** that validates `feature_list.json` schema, checks `claude-progress.txt` and `init.sh`, and diffs against `HEAD:feature_list.json` to block deleting features or editing verification steps.
- `feature_list.json`, `claude-progress.txt`, `init.sh` — starter harness files ready to adapt.

## How the Loop Works

1. **Session 1 (`/run-shift <spec>`)** — Routes to `initializer`, which creates the project scaffold, `init.sh`, `feature_list.json` (all `"passes": false`), `claude-progress.txt`, and the initial Git commit.
2. **Sessions 2..N (`/run-shift`)** — Routes to `coding-worker` in a fresh context window:
   - runs `pwd`, reads `claude-progress.txt`, `git log`, `feature_list.json`, and executes `./init.sh`;
   - fixes any broken baseline first;
   - picks one `"passes": false` feature, implements it, and verifies every step end-to-end before flipping `"passes": true`;
   - appends a handoff note to `claude-progress.txt` and commits cleanly.
3. **Stop Hook Enforcement** — Before the session closes, `.claude/settings.json` runs `node scripts/verify-handoff.mjs`. If a feature was removed or its `steps` were weakened, the hook exits 1 with a `Remediation:` message.

## Evidence & Attribution Notes

- The two-agent split, file names (`feature_list.json`, `claude-progress.txt`, `init.sh`), JSON-over-Markdown choice, boot ritual, and no-test-deletion rule come directly from Anthropic's engineering post.
- Anthropic did not publish a drop-in `.claude/` folder in the article; every file in `files/` is marked `origin: implementation` — a runnable Claude Code implementation operationalizing those documented mechanisms.

## Trade-offs & When to Use

- **Works best for:** Multi-hour or multi-session greenfield builds, large feature sets, and autonomous shift-work runs.
- **Less suited for:** Quick single-PR bug fixes where maintaining `feature_list.json` and shift logs adds overhead.
