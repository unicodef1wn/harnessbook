# Durable Claude Code Harness on Vercel Sandbox

Distilled from Vercel Engineering's official [AI SDK Claude Code Harness docs](https://vercel.com/docs/ai-sdk/harnesses/claude-code) and the [vercel-labs/durable-harness](https://github.com/vercel-labs/durable-harness) repository.

## Why this setup works

Running Claude Code as a cloud backend introduces two problems that local CLI sessions do not face:

1. **Multi-tenant isolation:** Claude Code executes arbitrary shell commands and edits files on disk, so it cannot safely share a server process with other tenants or hold raw provider API keys.
2. **Crash and timeout recovery:** Multi-minute agent runs fail when a serverless function times out or a container drops. Without an event log, restarting wastes tokens and repeats side effects.

Vercel splits responsibilities across four layers:

- **Vercel Sandbox (`@ai-sdk/sandbox-vercel`):** Ephemeral per-session container hosting the `claude` CLI and repository checkout at `/workspace`.
- **AI Gateway:** Server-side inference routing so provider keys stay on the orchestrator function, never inside the sandbox.
- **Claude Code Harness (`@ai-sdk/harness-claude-code`):** Adapter connecting AI SDK's `HarnessAgent` to Claude Code's native loop.
- **Durable World (`@workflow/world-vercel`):** Append-only event log of turns, model responses, and tool calls so a new function instance can replay completed steps and resume after crashes.

## Drop-in usage

Copy `files/` into your project repository:

```bash
cp -R setups/vercel-durable-claude-sandbox/files/. /path/to/your-repo/
chmod +x /path/to/your-repo/scripts/run-durable-turn.sh
```

Install the Vercel AI SDK harness packages in your orchestrator service:

```bash
pnpm add @ai-sdk/harness @ai-sdk/harness-claude-code @ai-sdk/sandbox-vercel @workflow/world-vercel
```

Wire `agent/durable-claude-agent.ts` into your server route or workflow runner, and set `AI_GATEWAY_URL` plus `VERIFY_CMD` for deterministic turn checks.

## Attribution notes

- **Official patterns:** `HarnessAgent`, `@ai-sdk/harness-claude-code`, `createWorld()` from `@workflow/world-vercel`, `/workspace` isolation in Vercel Sandbox, and AI Gateway credential separation come directly from Vercel's docs and `vercel-labs/durable-harness`.
- **Implementation:** `CLAUDE.md`, `.claude/settings.json`, `sandbox-auditor.md`, `sandbox-config.json`, and the `guard-sandbox-boundary.mjs` / `verify-sandbox-exit.mjs` hooks are drop-in Harnessbook defense-in-depth artifacts for repositories executed inside `/workspace`.

## Trade-offs

- Durable replay assumes tool steps are idempotent or isolated to the ephemeral sandbox filesystem. Side-effecting external webhooks should run as explicit server-side tools outside the sandbox.
- Routing all inference through AI Gateway adds a small network hop in exchange for centralized key isolation, observability, and rate-limit management.
