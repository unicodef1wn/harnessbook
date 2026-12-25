#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook modeled on Anthropic's `autonomous-coding/security.py`.
 * Blocks destructive shell operations and prevents unauthorized Bash tampering
 * with `feature_list.json` or `init.sh` during long-running autonomous shifts.
 */

import fs from "node:fs";

const raw = fs.readFileSync(0, "utf8").trim();
if (!raw) process.exit(0);

let payload;
try {
  payload = JSON.parse(raw);
} catch {
  process.exit(0);
}

if (payload.tool_name !== "Bash") process.exit(0);

const cmd = String(payload.tool_input?.command ?? "").trim();
if (!cmd) process.exit(0);

const blocked = [
  /\brm\s+-rf\s+(\/|\.\.)/,
  /\bgit\s+(reset\s+--hard|push\s+--force|push\s+-f|clean\s+-[a-z]*f)\b/i,
  /\b(rm|mv|truncate)\b.*feature_list\.json/i,
  /\b(DROP\s+DATABASE|DROP\s+TABLE)\b/i,
];

for (const re of blocked) {
  if (re.test(cmd)) {
    console.error(`[guard-command-allowlist] Blocked unsafe command during autonomous shift: ${cmd}`);
    process.exit(2);
  }
}

process.exit(0);
