#!/usr/bin/env node
/**
 * Headless background runner blueprint modeled on Spotify Honk.
 * Loads a static, version-controlled prompt file, runs Claude Code in
 * non-interactive print mode with a turn cap, and emits structured JSON
 * status for CI / fleet PR automation.
 *
 * Usage:
 *   node scripts/honk-runner.mjs --prompt-file .claude/rules/migration-end-state.md [--max-turns 20]
 */

import fs from "node:fs";
import { execFileSync } from "node:child_process";

const args = process.argv.slice(2);
const promptIdx = args.indexOf("--prompt-file");
const turnsIdx = args.indexOf("--max-turns");

if (promptIdx === -1 || !args[promptIdx + 1]) {
  console.error("Usage: node scripts/honk-runner.mjs --prompt-file <path> [--max-turns 20]");
  process.exit(1);
}

const promptFile = args[promptIdx + 1];
const maxTurns = turnsIdx !== -1 && args[turnsIdx + 1] ? String(args[turnsIdx + 1]) : "20";

if (!fs.existsSync(promptFile)) {
  console.error(`[honk-runner] Prompt file not found: ${promptFile}`);
  process.exit(1);
}

const promptBody = fs.readFileSync(promptFile, "utf8");
const fullPrompt = [
  "Execute the following static migration specification in this repository.",
  "After deterministic verifiers pass, invoke the read-only diff-judge subagent to audit the diff.",
  "",
  promptBody,
].join("\n");

try {
  const stdout = execFileSync(
    "claude",
    ["-p", fullPrompt, "--max-turns", maxTurns, "--output-format", "json"],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
  );
  const diffStat = execFileSync("git", ["diff", "--stat"], { encoding: "utf8" }).trim();
  console.log(
    JSON.stringify(
      {
        status: "ok",
        promptFile,
        diffStat,
        agentOutputBytes: Buffer.byteLength(stdout, "utf8"),
      },
      null,
      2
    )
  );
} catch (err) {
  console.error(
    JSON.stringify(
      {
        status: "failed",
        promptFile,
        error: String(err.stderr || err.message || "unknown error").slice(0, 1200),
      },
      null,
      2
    )
  );
  process.exit(1);
}
