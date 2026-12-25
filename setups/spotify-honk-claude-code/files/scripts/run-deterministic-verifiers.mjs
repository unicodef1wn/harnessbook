#!/usr/bin/env node
/**
 * Claude Code Stop hook: deterministic build, lint, and test verification loop.
 * Executes HONK_BUILD_CMD, HONK_LINT_CMD, and HONK_TEST_CMD when set.
 * Exits 2 with failure output so the background agent iterates until green.
 */

import { execSync } from "node:child_process";

const steps = [
  ["build", process.env.HONK_BUILD_CMD?.trim()],
  ["lint", process.env.HONK_LINT_CMD?.trim()],
  ["test", process.env.HONK_TEST_CMD?.trim()],
].filter(([, cmd]) => Boolean(cmd));

for (const [label, cmd] of steps) {
  try {
    execSync(cmd, { encoding: "utf8", stdio: "pipe" });
  } catch (err) {
    const out = String(err.stderr || err.stdout || err.message || "").slice(0, 1500);
    console.error(`[honk-verifier] ${label} failed (${cmd}):\n${out}`);
    process.exit(2);
  }
}

process.exit(0);
