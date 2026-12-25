#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook: defense-in-depth sandbox boundary guard.
 * Blocks environment dumps, /proc/<pid>/environ reads, and file writes outside
 * the active workspace root with exit code 2.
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
  const blocked = [
    /\b(printenv|export\s+-p)\b/i,
    /(^|[;&|]\s*)env(\s|$)/,
    /\/proc\/[^/\s]+\/environ/i,
    /\bgit\s+(push|reset\s+--hard)\b/i,
  ];
  for (const re of blocked) {
    if (re.test(cmd)) {
      console.error(`[guard-sandbox-boundary] Blocked unsafe sandbox command: ${cmd}`);
      process.exit(2);
    }
  }
}

if (["Read", "Write", "Edit", "MultiEdit"].includes(toolName)) {
  const target = input.file_path ?? input.path;
  if (typeof target === "string" && target.length > 0) {
    if (/^\/proc\/.*environ/.test(target) || /(^|\/)\.env(\.|$)/.test(target)) {
      console.error(`[guard-sandbox-boundary] Blocked secret file access: ${target}`);
      process.exit(2);
    }
    if (toolName !== "Read") {
      const resolved = path.resolve(cwd, target);
      const rel = path.relative(cwd, resolved);
      if (rel.startsWith("..") || path.isAbsolute(rel)) {
        console.error(`[guard-sandbox-boundary] Blocked write outside workspace (${cwd}): ${target}`);
        process.exit(2);
      }
    }
  }
}

process.exit(0);
