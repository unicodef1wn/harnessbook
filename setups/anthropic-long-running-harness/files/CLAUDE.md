# CLAUDE.md — Long-Running Two-Agent Harness

This repository uses Anthropic Engineering's two-agent shift-work harness for
multi-session autonomous coding.

## Harness Files (Source of Truth)
- `feature_list.json` — Granular end-to-end feature checklist (`passes: false` by default).
- `claude-progress.txt` — Append-only cross-session handoff log.
- `init.sh` — Deterministic environment bootstrap and baseline smoke check.
- `scripts/verify-handoff.mjs` — Mechanical guard verifying harness invariants.

## Non-Negotiable Rules
1. **Boot ritual first.** Every new coding session must inspect `pwd`, read
   `claude-progress.txt`, inspect `git log -n 10 --oneline`, read
   `feature_list.json`, and run `./init.sh` before editing code.
2. **Fix broken baseline before new work.** If `./init.sh` or baseline smoke
   checks fail, repair the existing app first.
3. **One feature per session.** Pick the single highest-priority entry in
   `feature_list.json` with `"passes": false`. Do not attempt to one-shot the
   whole backlog.
4. **Never delete or weaken tests.** It is unacceptable to remove features or
   edit `steps` in `feature_list.json` to make them pass. You may only flip
   `"passes": true` after real end-to-end verification (e.g., running the app
   and verifying user-visible behavior).
5. **Clean handoff every session.** Before finishing, run
   `node scripts/verify-handoff.mjs`, append a concise shift summary to
   `claude-progress.txt`, and leave a clean git commit.

## Agents & Commands
- `.claude/agents/initializer.md` — Session 1 one-time project & harness setup.
- `.claude/agents/coding-worker.md` — Sessions 2..N incremental feature worker.
- `/run-shift` (`.claude/commands/run-shift.md`) — Runs initializer if uninitialized, otherwise runs one coding shift.
