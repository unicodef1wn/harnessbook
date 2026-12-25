#!/usr/bin/env node
/**
 * Claude Code Stop hook for Dex Horthy's RPI (Research -> Plan -> Implement) workflow.
 * When non-trivial code changes exist (>3 changed files), verifies that a
 * compacted plan or research artifact exists under `thoughts/` so large
 * implementations never skip the upstream compaction gate.
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const cwd = process.cwd();

function countChangedCodeFiles() {
  try {
    const out = execFileSync("git", ["status", "--porcelain"], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
    if (!out) return 0;
    return out
      .split(/\r?\n/)
      .map((line) => line.slice(3).trim())
      .filter((f) => f && !f.startsWith("thoughts/") && !f.endsWith(".md")).length;
  } catch {
    return 0;
  }
}

function hasMarkdownIn(dir) {
  const full = path.join(cwd, dir);
  if (!fs.existsSync(full)) return false;
  return fs.readdirSync(full).some((f) => f.endsWith(".md") && f !== "README.md");
}

const changedCode = countChangedCodeFiles();
if (changedCode >= 4) {
  const hasPlan = hasMarkdownIn("thoughts/plans") || hasMarkdownIn("thoughts/research");
  if (!hasPlan) {
    console.error(
      `[check-compaction] ${changedCode} code files changed without a compacted brief in thoughts/plans/ or thoughts/research/. ` +
        `Run /research or /plan first to keep context disciplined.`
    );
    process.exit(2);
  }
}

process.exit(0);
