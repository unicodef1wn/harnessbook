# Two-Context Spec & Parallel VibeTunnel Fleet

Distilled from Peter Steinberger's (`@steipete`) public engineering posts ([Just Talk To It](https://steipete.me/posts/just-talk-to-it/), [VibeTunnel](https://steipete.me/posts/2025/vibetunnel-turn-any-browser-into-your-mac-terminal/)) and the [VibeTunnel](https://github.com/amantus-ai/vibetunnel) repository.

## Why this setup works

Running 3 to 8 parallel Claude Code sessions breaks down in two predictable ways:

1. **Context pollution:** Designing a feature and implementing it in the same thread fills the window with exploration noise before the first edit is written.
2. **Terminal roulette:** Half a dozen tabs all titled `claude` make it impossible to see which worker is blocked, which branch it owns, or whether it drifted outside its task.

This harness fixes both with a strict Two-Context Spec split, CLI-first instructions (no heavy MCP server bloat), isolated git worktrees, VibeTunnel tab labeling, and deterministic `exit 2` hooks.

## Architecture

1. **Context 1 (`/spec`):** Read the relevant `docs/*.md` subsystem notes, clarify edge cases, and write a compact `docs/spec.md` containing scope, non-goals, and exact CLI verification commands.
2. **Worktree fan-out (`scripts/vt-fleet.sh`):** Spawn one git worktree per task slug, copy local env files via `.worktreeinclude`, set the tab title with `vt title` (or standard terminal OSC escape codes), and launch Claude Code.
3. **Context 2 (`/ship`):** Each worker starts with a clean context window, reads `docs/spec.md`, implements only its scoped slice, and iterates against fast CLI tests.
4. **Deterministic guards:**
   - `PreToolUse` (`scripts/guard-parallel-scope.mjs`) exits `2` on `git reset --hard`, `git push --force`, `rm -rf /`, or file writes escaping the active worktree directory.
   - `Stop` (`scripts/verify-spec-loop.mjs`) exits `2` if git conflict markers remain in tracked files or if `VERIFY_CMD` fails.

## Drop-in usage

Copy `files/` into your repository root and make the launcher executable:

```bash
cp -R setups/peter-steinberger-two-context-spec/files/. /path/to/your-repo/
chmod +x /path/to/your-repo/scripts/vt-fleet.sh
```

Run a spec session first, then spin up parallel workers:

```bash
claude "/spec Add rate limiting to webhook ingestion"
./scripts/vt-fleet.sh webhook-rate-limit webhook-retry-tests
```

Set `VERIFY_CMD` (for example `VERIFY_CMD="npm test"`) in your shell or `.env.local` so the `Stop` hook enforces your project's real test command.

## Attribution notes

- **Source ideas:** Two-Context Spec separation, CLI-first / minimal-MCP philosophy, small `docs/*.md` subsystem docs, and VibeTunnel parallel terminal orchestration come directly from Peter Steinberger's public posts and `amantus-ai/vibetunnel`.
- **Implementation:** `CLAUDE.md`, `.worktreeinclude`, `.claude/settings.json`, `/spec`, `/ship`, `vt-fleet.sh`, and the Node `exit 2` guard scripts are runnable Harnessbook implementations built for late-2026 Claude Code.

## Trade-offs

- Parallel worktrees assume your test suite can run concurrently without fighting over a single shared port or database. Use per-worktree env overrides when running integration tests.
- Keeping `docs/spec.md` short requires discipline. If a spec grows past ~80 lines, split it into two worktree tasks.
