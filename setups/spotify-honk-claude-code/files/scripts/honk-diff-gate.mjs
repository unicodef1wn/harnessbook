#!/usr/bin/env node
/**
 * Spotify Honk Deterministic Diff Gate (anti-cheating + scope budget).
 * Catches common background-agent failure modes reported in Spotify's Honk
 * Part 3 post before LLM-as-a-Judge runs:
 *  - Skipping/disabling tests (it.skip, test.skip, xit, @Ignore, pytest.mark.skip)
 *  - Deleting existing test files
 *  - Exceeding max changed files or max diff lines (HONK_MAX_FILES / HONK_MAX_LINES)
 *
 * Exits 2 when invoked as a Claude Code Stop hook if any violation is detected.
 */

import { execFileSync } from "node:child_process";

const maxFiles = Number(process.env.HONK_MAX_FILES || 25);
const maxLines = Number(process.env.HONK_MAX_LINES || 800);

function git(args) {
  try {
    return execFileSync("git", args, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    return "";
  }
}

const violations = [];

const statusLines = git(["diff", "--name-status"]).trim().split(/\r?\n/).filter(Boolean);
if (statusLines.length > maxFiles) {
  violations.push(
    `Changed file count (${statusLines.length}) exceeds HONK_MAX_FILES (${maxFiles}).`
  );
}

for (const line of statusLines) {
  const [status, file] = line.split(/\t+/);
  if (status === "D" && /(^|\/)(test|tests|__tests__)\/|\.(test|spec)\./i.test(file || "")) {
    violations.push(`Deleted test file is forbidden in automated migrations: ${file}`);
  }
}

const diffText = git(["diff", "-U0"]);
const addedLines = diffText
  .split(/\r?\n/)
  .filter((l) => l.startsWith("+") && !l.startsWith("+++"));

if (addedLines.length > maxLines) {
  violations.push(`Added lines (${addedLines.length}) exceed HONK_MAX_LINES (${maxLines}).`);
}

const cheatPatterns = [
  /\b(it|test|describe)\.skip\s*\(/,
  /\b(xit|xtest|xdescribe)\s*\(/,
  /@Ignore\b/,
  /@Disabled\b/,
  /pytest\.mark\.skip/,
  /eslint-disable\b/,
  /@ts-nocheck\b/,
];

for (const line of addedLines) {
  for (const re of cheatPatterns) {
    if (re.test(line)) {
      violations.push(`Detected test/lint suppression in added line: ${line.slice(0, 100)}`);
      break;
    }
  }
}

if (violations.length > 0) {
  console.error("[honk-diff-gate] Blocked background run due to diff policy violations:");
  for (const v of violations) console.error(`- ${v}`);
  process.exit(2);
}

process.exit(0);
