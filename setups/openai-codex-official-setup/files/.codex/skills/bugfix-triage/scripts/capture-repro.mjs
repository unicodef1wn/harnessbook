#!/usr/bin/env node
/**
 * Bundled helper for the `bugfix-triage` Codex skill.
 * Executes a reproduction command, prints git SHA, exit code, duration, and
 * bounded stdout/stderr tail so Codex gets clean evidence without flooding context.
 *
 * Usage:
 *   node .codex/skills/bugfix-triage/scripts/capture-repro.mjs -- <cmd> [args...]
 */

import { execFileSync, spawnSync } from "node:child_process";

const sepIndex = process.argv.indexOf("--");
const cmdArgs = sepIndex >= 0 ? process.argv.slice(sepIndex + 1) : process.argv.slice(2);

if (cmdArgs.length === 0) {
  console.error("Usage: node capture-repro.mjs -- <command> [args...]");
  process.exit(1);
}

let sha = "unknown";
try {
  sha = execFileSync("git", ["rev-parse", "--short", "HEAD"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
} catch {
  // Repo may not have commits yet.
}

const [bin, ...args] = cmdArgs;
const startedAt = Date.now();
const res = spawnSync(bin, args, { encoding: "utf8" });
const elapsedMs = Date.now() - startedAt;

function tailLines(text, limit = 40) {
  const lines = (text || "").trim().split(/\r?\n/).filter(Boolean);
  if (lines.length <= limit) return lines.join("\n");
  return `... (${lines.length - limit} earlier lines omitted)\n` + lines.slice(-limit).join("\n");
}

console.log(`=== REPRO SNAPSHOT ===`);
console.log(`commit:   ${sha}`);
console.log(`command:  ${cmdArgs.join(" ")}`);
console.log(`exitCode: ${res.status ?? "signal"}`);
console.log(`duration: ${elapsedMs}ms`);

if (res.stdout && res.stdout.trim()) {
  console.log("\n--- stdout (tail) ---");
  console.log(tailLines(res.stdout));
}
if (res.stderr && res.stderr.trim()) {
  console.log("\n--- stderr (tail) ---");
  console.log(tailLines(res.stderr));
}

process.exit(res.status ?? 1);
