# Honk Background Coding Agent & Verification Loop

Distilled from Spotify Engineering's three-part series on **Honk**, their background coding agent built on **Claude Code** and the **Claude Agent SDK**:

1. [1,500+ PRs Later: Spotify's Journey with Our Background Coding Agent (Part 1)](https://engineering.atspotify.com/2025/11/1500-prs-later-spotifys-journey-with-our-background-coding-agent-honk-part-1/)
2. [Background Coding Agents: Context Engineering (Part 2)](https://engineering.atspotify.com/2025/11/background-coding-agents-context-engineering-honk-part-2/)
3. [Background Coding Agents: Predictable Results Through Strong Feedback Loops (Part 3)](https://engineering.atspotify.com/2025/12/background-coding-agents-predictable-results-through-strong-feedback-loops-honk-part-3/)

## Why this setup works

Fleet-wide migrations (dependency bumps, API replacements, dataset consumer updates) break traditional AST/regex scripts whenever repositories diverge. Spotify found that background Claude Code agents merge reliably at scale only when three constraints are enforced together:

1. **Constrained tool surface:** Inside the container, the agent does not get unrestricted shell access. It gets `rg`, read-only `git` commands, and the project's build/test verifier.
2. **End-state prompts over step-by-step scripts:** Static, version-controlled prompts with explicit preconditions and concrete before/after examples outperform brittle procedural checklists.
3. **Two-tier feedback loop:** Deterministic build/lint/test verifiers run in a `Stop` hook (`exit 2` on failure), followed by a read-only **LLM-as-a-Judge** subagent (`diff-judge`) that checks the git diff against the original task intent before a PR is opened.

## Drop-in usage

Copy `files/` into your target repository:

```bash
cp -R setups/spotify-honk-claude-code/files/. /path/to/your-repo/
```

Configure the deterministic verifier commands in your CI or container environment:

```bash
export HONK_BUILD_CMD="npm run build"
export HONK_LINT_CMD="npm run lint"
export HONK_TEST_CMD="npm test"
```

Run a headless background task via the included runner blueprint:

```bash
node scripts/honk-runner.mjs --prompt-file .claude/rules/migration-end-state.md
```

## Attribution notes

- **Source ideas:** Constrained container tool allowlist, static version-controlled end-state prompts with before/after examples, deterministic Stop-hook verification, and LLM-as-a-Judge diff evaluation come directly from Spotify Engineering's Honk Part 1-3 posts.
- **Implementation:** Spotify's internal Backstage and Fleetshift infrastructure is not public. The `.claude/settings.json`, `guard-tool-surface.mjs`, `run-deterministic-verifiers.mjs`, `diff-judge.md`, and `honk-runner.mjs` files are clean, standalone Harnessbook implementations of the published architecture.

## Trade-offs

- Narrowing the Bash allowlist prevents surprises in unattended containers, but you must explicitly register your repo's build/test binary in `HONK_ALLOWED_BINS` or `guard-tool-surface.mjs`.
- Running both deterministic verifiers and a `diff-judge` pass adds latency per repository, which is ideal for asynchronous CI/fleet runs but heavier than an interactive local loop.
