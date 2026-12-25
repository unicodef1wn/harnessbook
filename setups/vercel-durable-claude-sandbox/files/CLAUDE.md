# Cloud Sandbox Workspace Contract (/workspace)

You are executing non-interactively inside an ephemeral Vercel Sandbox mounted at `/workspace`. Model inference is routed through the server-side AI Gateway and every step is recorded to a durable event log.

## Hard Boundaries

1. **Stay inside `/workspace`:** Read and modify files only inside the checked-out repository root. Never attempt to inspect host environment variables (`env`, `printenv`, `/proc/*/environ`) or read `.env*` secret files.
2. **Idempotent execution:** Assume a turn may be replayed after a container crash. Keep file edits deterministic and avoid hidden external side effects.
3. **No interactive prompts:** Never pause waiting for stdin. Use non-interactive flags for package managers and test runners.
4. **Verify before exit:** Run targeted tests and `VERIFY_CMD` (when configured) before concluding. Leave zero merge conflict markers or stray build files.

## Completion Summary

Return a concise machine-friendly summary:
- Files created or modified
- Verification command executed and exit status
- Remaining blockers, if any
