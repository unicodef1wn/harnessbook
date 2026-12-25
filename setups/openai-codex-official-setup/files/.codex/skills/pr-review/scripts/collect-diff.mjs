#!/usr/bin/env node
/**
 * Bundled helper for the `pr-review` Codex skill.
 * Prints a compact diff summary, changed file list, and runs a quick regex scan
 * for merge conflict markers, debug leftovers, and accidental secret patterns.
 *
 * Usage:
 *   node .codex/skills/pr-review/scripts/collect-diff.mjs [base-ref]
 */

import { execFileSync } from "node:child_process";

const baseRef = process.argv[2] || "HEAD";

function git(args) {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
}

let diffRange = [baseRef];
try {
  if (baseRef !== "HEAD") {
    git(["rev-parse", "--verify", baseRef]);
    diffRange = [`${baseRef}...HEAD`];
  }
} catch {
  diffRange = ["HEAD"];
}

let stat = "";
let patch = "";
try {
  stat = git(["diff", "--stat", ...diffRange]);
  patch = git(["diff", "--unified=0", ...diffRange]);
} catch (err) {
  console.error(`[collect-diff] git diff failed: ${err.message}`);
  process.exit(1);
}

console.log("=== DIFF STAT ===");
console.log(stat || "(no committed/tracked diff)");

const addedLines = patch
  .split(/\r?\n/)
  .filter((line) => line.startsWith("+") && !line.startsWith("+++"));

const checks = [
  { label: "merge-conflict-marker", re: /^\+(<{7}|={7}|>{7})/ },
  { label: "skipped-test", re: /\b(it|test|describe)\.(skip|only)\s*\(/ },
  { label: "ts-ignore", re: /@ts-(ignore|nocheck)\b/ },
  { label: "possible-secret", re: /(AKIA[0-9A-Z]{16}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{20,}|-----BEGIN [A-Z ]+PRIVATE KEY-----)/ },
];

const flags = [];
for (const line of addedLines) {
  for (const check of checks) {
    if (check.re.test(line)) {
      flags.push(`[${check.label}] ${line.slice(0, 140)}`);
    }
  }
}

console.log("\n=== AUTOMATED RISK FLAGS ===");
if (flags.length === 0) {
  console.log("None detected.");
} else {
  for (const f of flags) console.log(`- ${f}`);
}
