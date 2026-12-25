#!/usr/bin/env node
/**
 * Claude Code PreToolUse hook: Spotify Honk constrained container tool surface.
 * Allows only narrow read-only search/git inspection and configured build/test
 * executables. Exits 2 on any out-of-policy shell command.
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

const extraBins = (process.env.HONK_ALLOWED_BINS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const allowedPrefixes = [
  "rg ",
  "git status",
  "git diff",
  "git log",
  "npm test",
  "npm run ",
  "pnpm test",
  "pnpm run ",
  "node --test",
  "mvn test",
  "gradle test",
  ...extraBins.map((b) => `${b} `),
];

const forbiddenPatterns = [
  /[;|`]|&&|\$\(/,
  /\b(curl|wget|ssh|scp|nc|git\s+push|git\s+reset|rm\s+-rf)\b/i,
];

for (const re of forbiddenPatterns) {
  if (re.test(cmd)) {
    console.error(`[guard-tool-surface] Blocked shell chaining or disallowed binary: ${cmd}`);
    process.exit(2);
  }
}

const allowed = allowedPrefixes.some((prefix) => cmd === prefix.trim() || cmd.startsWith(prefix));
if (!allowed) {
  console.error(
    `[guard-tool-surface] Command not in Honk container allowlist: "${cmd}". ` +
      `Allowed prefixes: ${allowedPrefixes.map((p) => p.trim()).join(", ")}`
  );
  process.exit(2);
}

process.exit(0);
