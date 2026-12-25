#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook: enforces the Karpathy Autoresearch invariant
 * that evaluation harness files (prepare.py, ratchet-step.sh, etc.) are
 * strictly read-only. Exits 2 on any attempt to edit or overwrite them.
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

const protectedFiles = (
  process.env.AUTORESEARCH_READONLY ||
  "prepare.py,scripts/ratchet-step.sh,scripts/guard-readonly-eval.mjs"
)
  .split(",")
  .map((s) => s.trim().replace(/^\.\//, ""))
  .filter(Boolean);

const toolName = String(payload.tool_name ?? "");
const input = payload.tool_input ?? {};

if (["Write", "Edit", "MultiEdit"].includes(toolName)) {
  const target = String(input.file_path ?? input.path ?? "");
  const rel = path.relative(process.cwd(), path.resolve(process.cwd(), target)).replace(/\\/g, "/");
  if (protectedFiles.includes(rel)) {
    console.error(`[guard-readonly-eval] Blocked edit to read-only evaluator file: ${rel}`);
    process.exit(2);
  }
}

if (toolName === "Bash") {
  const cmd = String(input.command ?? "");
  for (const file of protectedFiles) {
    const escaped = file.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const mutateRe = new RegExp(`(>\\s*|\\b(rm|mv|sed\\s+-i|perl\\s+-i|truncate)\\b.*)${escaped}`);
    if (mutateRe.test(cmd)) {
      console.error(`[guard-readonly-eval] Blocked shell mutation of read-only file (${file}): ${cmd}`);
      process.exit(2);
    }
  }
}

process.exit(0);
