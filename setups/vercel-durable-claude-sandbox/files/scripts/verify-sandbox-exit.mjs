#!/usr/bin/env node
/**
 * Claude Code Stop hook for Vercel Sandbox /workspace:
 * 1. Verifies git diff --check (no conflict markers or trailing errors)
 * 2. Scans added diff lines for accidental credential / API key leaks
 * 3. Runs optional VERIFY_CMD before completing the durable turn
 */

import { execFileSync, execSync } from "node:child_process";

try {
  const diffIssues = execFileSync("git", ["diff", "--check"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
  if (diffIssues) {
    console.error(`[verify-sandbox-exit] git diff --check found issues:\n${diffIssues}`);
    process.exit(2);
  }
} catch (err) {
  const msg = String(err.stdout || err.stderr || err.message || "").trim();
  if (msg && !msg.includes("not a git repository")) {
    console.error(`[verify-sandbox-exit] git diff --check failed:\n${msg}`);
    process.exit(2);
  }
}

// Secret-leak scanner on newly added diff lines
let diffText = "";
try {
  diffText = execFileSync("git", ["diff", "-U0"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
} catch {
  diffText = "";
}

const secretPatterns = [
  ["Anthropic API key", /\bsk-ant-[A-Za-z0-9_-]{20,}/],
  ["OpenAI API key", /\bsk-(?:proj-|live-)?[A-Za-z0-9_-]{24,}/],
  ["GitHub token", /\b(?:ghp|gho|ghu|ghs|github_pat)_[A-Za-z0-9_]{20,}/],
  ["AWS access key", /\bAKIA[0-9A-Z]{16}\b/],
  ["Private key header", /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
];

const leaks = [];
for (const line of diffText.split(/\r?\n/)) {
  if (!line.startsWith("+") || line.startsWith("+++")) continue;
  for (const [label, re] of secretPatterns) {
    if (re.test(line)) {
      leaks.push(`${label} matched in added diff line`);
      break;
    }
  }
}

if (leaks.length > 0) {
  console.error("[verify-sandbox-exit] Blocked turn due to potential secret leak in diff:");
  for (const leak of leaks) console.error(`- ${leak}`);
  process.exit(2);
}

const verifyCmd = process.env.VERIFY_CMD?.trim();
if (verifyCmd) {
  try {
    execSync(verifyCmd, { encoding: "utf8", stdio: "pipe" });
  } catch (err) {
    const out = String(err.stderr || err.stdout || err.message || "").slice(0, 1200);
    console.error(`[verify-sandbox-exit] VERIFY_CMD failed (${verifyCmd}):\n${out}`);
    process.exit(2);
  }
}

process.exit(0);
