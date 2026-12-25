#!/usr/bin/env node
/**
 * Zero-dependency surgical diff-scope guard.
 * Flags oversized or scattered uncommitted diffs so coding agents catch scope creep early.
 *
 * Usage:
 *   node scripts/check-diff-scope.mjs [--max-files=10] [--max-lines=300] [--hook]
 *
 * In --hook mode (Claude Code Stop hook), exits with code 2 on violation so
 * Claude Code blocks handoff and feeds the remediation message back to the model.
 */

import { execFileSync } from "node:child_process";

function parseFlag(name, fallback) {
  const prefix = `--${name}=`;
  const match = process.argv.find((arg) => arg.startsWith(prefix));
  if (!match) return fallback;
  const parsed = Number.parseInt(match.slice(prefix.length), 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

const isHook = process.argv.includes("--hook");
const failCode = isHook ? 2 : 1;
const maxFiles = parseFlag("max-files", 10);
const maxLines = parseFlag("max-lines", 300);

let raw = "";
try {
  raw = execFileSync("git", ["diff", "--numstat", "HEAD"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
} catch {
  try {
    raw = execFileSync("git", ["diff", "--numstat"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (err) {
    console.error(`[check-diff-scope] Failed to run git diff: ${err.message}`);
    process.exit(0);
  }
}

if (!raw) {
  console.log("[check-diff-scope] OK — no tracked diff lines detected.");
  process.exit(0);
}

const rows = raw.split(/\r?\n/).filter(Boolean);
let totalLines = 0;
const files = [];

for (const row of rows) {
  const [addedStr, deletedStr, filePath] = row.split("\t");
  const added = addedStr === "-" ? 0 : Number.parseInt(addedStr, 10) || 0;
  const deleted = deletedStr === "-" ? 0 : Number.parseInt(deletedStr, 10) || 0;
  totalLines += added + deleted;
  files.push({ filePath, added, deleted });
}

const failures = [];
if (files.length > maxFiles) {
  failures.push(`Changed ${files.length} files (limit: ${maxFiles}).`);
}
if (totalLines > maxLines) {
  failures.push(`Changed ${totalLines} lines (limit: ${maxLines}).`);
}

if (failures.length > 0) {
  console.error("[check-diff-scope] FAILED — diff exceeds surgical thresholds:");
  for (const msg of failures) console.error(`- ${msg}`);
  console.error("Remediation: revert unrelated edits or ask the user before keeping a broad refactor.");
  process.exit(failCode);
}

console.log(`[check-diff-scope] OK — ${files.length} file(s), ${totalLines} changed line(s).`);
