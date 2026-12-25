#!/usr/bin/env node
/**
 * Claude Code Stop hook: verify git conflict hygiene and optional VERIFY_CMD
 * before allowing a parallel worktree worker to finish its turn.
 */

import { execSync } from "node:child_process";

function run(cmd) {
  return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] });
}

try {
  const conflicts = run("git diff --check").trim();
  if (conflicts) {
    console.error(`[verify-spec-loop] git diff --check reported issues:\n${conflicts}`);
    process.exit(2);
  }
} catch (err) {
  const stderr = String(err.stdout || err.stderr || err.message || "").trim();
  if (stderr && !stderr.includes("not a git repository")) {
    console.error(`[verify-spec-loop] git diff --check failed:\n${stderr}`);
    process.exit(2);
  }
}

const verifyCmd = process.env.VERIFY_CMD?.trim();
if (verifyCmd) {
  try {
    execSync(verifyCmd, { stdio: "pipe", encoding: "utf8" });
  } catch (err) {
    const out = String(err.stderr || err.stdout || err.message || "").slice(0, 1200);
    console.error(`[verify-spec-loop] VERIFY_CMD failed (${verifyCmd}):\n${out}`);
    process.exit(2);
  }
}

process.exit(0);
