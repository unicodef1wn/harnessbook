#!/usr/bin/env node
/**
 * Claude Code PreToolUse (Bash) guard blocking high-risk infra, SQL, and git commands.
 * Reads Claude Code's JSON hook payload from stdin and exits with code 2 on violation.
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

const cmd = String(payload.tool_input?.command || "");
if (!cmd) process.exit(0);

const blocked = [
  { re: /\bterraform\s+(apply|destroy)\b/i, label: "mutating Terraform command (plan-only in agent sessions)" },
  { re: /\bkubectl\s+(delete|apply|patch|scale)\b/i, label: "mutating Kubernetes command" },
  { re: /\b(DROP\s+TABLE|DROP\s+DATABASE|TRUNCATE\s+TABLE)\b/i, label: "destructive SQL statement" },
  { re: /\bgit\s+(push\s+(--force|-f)\b|reset\s+--hard\b|clean\s+-fd)/i, label: "destructive git command" },
  { re: /\brm\s+-rf\s+(\/|~|\.\.|\*)/, label: "dangerous recursive delete" },
];

for (const rule of blocked) {
  if (rule.re.test(cmd)) {
    console.error(`[guard-infra-bash] BLOCKED ${rule.label}: ${cmd.slice(0, 140)}`);
    console.error("Remediation: run read-only diagnostics or generate a plan/migration file for human execution.");
    process.exit(2);
  }
}

process.exit(0);
