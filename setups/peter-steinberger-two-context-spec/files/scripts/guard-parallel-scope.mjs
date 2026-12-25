#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook: parallel worktree scope guard.
 * Exits 2 with a concise stderr message to block unsafe commands or
 * out-of-worktree writes across concurrent sessions.
 */

import fs from "node:fs";
import path from "node:path";

const raw = fs.readFileSync(0, "utf8").trim();
if (!raw) process.exit(0);

let payload;
try {
  payload = JSON.parse(raw);
} catch {
  process.exit(0);
}

const toolName = String(payload.tool_name ?? "");
const input = payload.tool_input ?? {};
const cwd = path.resolve(process.cwd());

if (toolName === "Bash") {
  const cmd = String(input.command ?? "");
  const blockedPatterns = [
    /\bgit\s+reset\s+--hard\b/i,
    /\bgit\s+push\s+.*(--force|-f)\b/i,
    /\bgit\s+clean\s+-[a-z]*f/i,
    /\bgit\s+worktree\s+remove\s+--force\b/i,
    /\brm\s+-rf\s+\/(\s|$)/i,
  ];
  for (const re of blockedPatterns) {
    if (re.test(cmd)) {
      console.error(`[guard-parallel-scope] Blocked destructive command in parallel worktree: ${cmd}`);
      process.exit(2);
    }
  }
}

if (["Write", "Edit", "MultiEdit"].includes(toolName)) {
  const target = input.file_path ?? input.path;
  if (typeof target === "string" && target.length > 0) {
    const resolved = path.resolve(cwd, target);
    const rel = path.relative(cwd, resolved);
    if (rel.startsWith("..") || path.isAbsolute(rel)) {
      console.error(
        `[guard-parallel-scope] Blocked write outside current worktree (${cwd}): ${target}`
      );
      process.exit(2);
    }
  }
}

process.exit(0);
