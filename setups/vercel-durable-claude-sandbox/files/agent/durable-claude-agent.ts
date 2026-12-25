/**
 * Server-side Durable Claude Code Agent Orchestrator.
 *
 * Mirrors Vercel's documented control-plane / data-plane architecture:
 * - @ai-sdk/harness/agent (`HarnessAgent`, `createHarnessSandboxTemplate`)
 * - @ai-sdk/harness-claude-code (`claudeCode`)
 * - @ai-sdk/sandbox-vercel (`createVercelNetworkSandboxSession`, `resumeVercelNetworkSandboxSession`)
 * - @workflow/world-vercel (`createWorld`) for durable crash-resumable event logs
 *
 * Reference:
 * - https://vercel.com/docs/ai-sdk/harnesses/claude-code
 * - https://github.com/vercel-labs/durable-harness
 */

import {
  createHarnessSandboxTemplate,
  HarnessAgent,
} from "@ai-sdk/harness/agent";
import { claudeCode } from "@ai-sdk/harness-claude-code";
import {
  createVercelNetworkSandboxSession,
  resumeVercelNetworkSandboxSession,
} from "@ai-sdk/sandbox-vercel";
import { createWorld } from "@workflow/world-vercel";

const sandboxTemplate = createHarnessSandboxTemplate({
  harness: claudeCode,
  workspaceDir: "/workspace",
});

export const durableClaudeAgent = new HarnessAgent({
  id: "cloud-claude-sandbox-agent",
  harness: claudeCode,
  // Routed through Vercel AI Gateway so provider API keys stay server-side.
  model: process.env.AI_GATEWAY_MODEL ?? "anthropic/claude-sonnet-4.5",
  // Append-only durable event log: replays completed turns after crashes.
  world: createWorld(),
  getSandboxSession: async ({ sandboxId }) => {
    if (sandboxId) {
      return resumeVercelNetworkSandboxSession({ sandboxId });
    }
    return createVercelNetworkSandboxSession({
      template: sandboxTemplate,
      timeoutMs: Number(process.env.SANDBOX_TIMEOUT_MS ?? 600_000),
    });
  },
});

export async function runDurableTask(prompt: string, threadId: string) {
  return durableClaudeAgent.generate({
    threadId,
    prompt,
  });
}
