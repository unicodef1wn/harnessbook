#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook enforcing Karpathy's "Surgical Changes" rule.
 * Reads Claude Code's JSON hook payload from stdin and exits with code 2 to
 * block repo-wide reformatters, lockfile churn, or edits to protected files.
 */

import fs from "node:fs";

let raw = "";
try {
  raw = fs.readFileSync(0, "utf8").trim();
} catch {
  process.exit(0);
}

if (!raw) process.exit(0);

let payload;
try {
  payload = JSON.parse(raw);
} catch {
  process.exit(0);
}

const toolName = String(payload.tool_name || "");
const input = payload.tool_input || {};

function block(reason) {
  console.error(`[guard-surgical] BLOCKED: ${reason}`);
  console.error("Remediation: keep edits strictly surgical; ask the user before touching protected files or running repo-wide formatters.");
  process.exit(2);
}

if (toolName === "Write" || toolName === "Edit") {
  const filePath = String(input.file_path || input.path || "").replace(/\\/g, "/");
  const protectedPatterns = [
    { re: /(^|\/)\.env($|\.)/, label: "environment secret file" },
    { re: /(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock|bun\.lockb?)$/, label: "lockfile (avoid unsolicited dependency churn)" },
    { re: /(^|\/)\.git\//, label: "internal .git metadata" },
  ];

  for (const rule of protectedPatterns) {
    if (rule.re.test(filePath)) {
      block(`Refusing unsolicited ${toolName} on ${rule.label}: ${filePath}`);
    }
  }
}

if (toolName === "Bash") {
  const cmd = String(input.command || "");
  const bannedPatterns = [
    { re: /\bprettier\b[^\n]*--write\s+(\.|src|app|\*)/, label: "repo-wide prettier --write (causes unrelated formatting churn)" },
    { re: /\beslint\b[^\n]*--fix\s+(\.|src|app|\*)/, label: "repo-wide eslint --fix (causes unrelated diff noise)" },
    { re: /\bgit\s+(reset\s+--hard|clean\s+-fd|push\s+(--force|-f)\b)/, label: "destructive git command" },
  ];

  for (const rule of bannedPatterns) {
    if (rule.re.test(cmd)) {
      block(`Blocked ${rule.label}: ${cmd.slice(0, 120)}`);
    }
  }
}

process.exit(0);
