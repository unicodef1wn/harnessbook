#!/usr/bin/env node
/**
 * Parallel Worktree Fleet Dashboard (Steinberger / VibeTunnel workflow).
 * Prints a compact status table of all git worktrees, their branch, dirty file
 * count, last commit age, and docs/spec.md checklist progress ([x] / [ ]).
 *
 * Usage:
 *   node scripts/fleet-status.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

function git(args, cwd) {
  return execFileSync("git", args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

function parseWorktrees() {
  const raw = git(["worktree", "list", "--porcelain"], process.cwd());
  const blocks = raw.split(/\r?\n\r?\n/).filter(Boolean);
  return blocks.map((block) => {
    const info = { path: "", branch: "(detached)" };
    for (const line of block.split(/\r?\n/)) {
      if (line.startsWith("worktree ")) info.path = line.slice(9).trim();
      if (line.startsWith("branch ")) info.branch = line.slice(7).replace("refs/heads/", "").trim();
    }
    return info;
  });
}

function specProgress(wtPath) {
  const specFile = path.join(wtPath, "docs", "spec.md");
  if (!fs.existsSync(specFile)) return "-";
  const text = fs.readFileSync(specFile, "utf8");
  const done = (text.match(/^\s*-\s*\[[xX]\]/gm) || []).length;
  const open = (text.match(/^\s*-\s*\[\s\]/gm) || []).length;
  const total = done + open;
  return total === 0 ? "0/0" : `${done}/${total}`;
}

const worktrees = parseWorktrees();
const rows = worktrees.map((wt) => {
  let dirty = 0;
  let lastCommit = "-";
  try {
    const st = git(["status", "--porcelain"], wt.path);
    dirty = st ? st.split(/\r?\n/).length : 0;
    lastCommit = git(["log", "-1", "--format=%cr"], wt.path) || "-";
  } catch {
    // Worktree directory may be missing or initializing.
  }
  return {
    name: path.basename(wt.path),
    branch: wt.branch,
    dirty: String(dirty),
    spec: specProgress(wt.path),
    lastCommit,
  };
});

const headers = { name: "WORKTREE", branch: "BRANCH", dirty: "DIRTY", spec: "SPEC", lastCommit: "LAST COMMIT" };
const all = [headers, ...rows];
const widths = {};
for (const key of Object.keys(headers)) {
  widths[key] = Math.max(...all.map((r) => r[key].length));
}

for (const [idx, row] of all.entries()) {
  const line = Object.keys(headers)
    .map((k) => row[k].padEnd(widths[k]))
    .join("  ");
  console.log(line);
  if (idx === 0) {
    console.log(Object.keys(headers).map((k) => "-".repeat(widths[k])).join("  "));
  }
}
