#!/usr/bin/env node
/**
 * Claude Code Stop hook verifying worktree hygiene before handoff.
 * Exits with code 2 if untracked secret files (.env, *.pem, *.key) or
 * unresolved merge conflict markers are present in tracked diffs.
 */

import { execFileSync } from "node:child_process";

function git(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

const issues = [];

try {
  const status = git(["status", "--porcelain"]);
  for (const line of status.split(/\r?\n/).filter(Boolean)) {
    const filePath = line.slice(3).trim();
    if (/(^|\/)(\.env(\.local|\.prod|\.staging)?|.*\.(pem|key|p12))$/.test(filePath) && !filePath.endsWith(".env.example")) {
      issues.push(`Sensitive file present in working tree: ${filePath}`);
    }
  }
} catch {
  process.exit(0);
}

try {
  const diff = git(["diff", "--unified=0"]);
  const hasConflict = diff
    .split(/\r?\n/)
    .some((line) => /^\+(<{7}|={7}|>{7})/.test(line));
  if (hasConflict) {
    issues.push("Unresolved git merge conflict markers detected in diff.");
  }
} catch {
  // Ignore if git diff cannot run yet.
}

if (issues.length > 0) {
  console.error("[check-worktree-clean] BLOCKED — worktree hygiene issues found:");
  for (const issue of issues) console.error(`- ${issue}`);
  console.error("Remediation: remove sensitive files or resolve conflict markers before finishing.");
  process.exit(2);
}

process.exit(0);
