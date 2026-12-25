#!/usr/bin/env node
/**
 * Deterministic PostToolUse Auto-Formatter Hook for Claude Code
 *
 * Reads Claude Code's PostToolUse JSON payload from stdin, extracts the edited
 * file path, and runs the repository's local formatter (Biome, Prettier, Ruff,
 * or gofmt) on that single file. Always exits 0 if no formatter is configured
 * so it never blocks an editing loop unnecessarily.
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

function readStdin() {
  try {
    return fs.readFileSync(0, "utf8");
  } catch {
    return "";
  }
}

function commandExists(bin) {
  try {
    execFileSync("which", [bin], { stdio: "ignore" });
    return true;
  } catch {
    return false;
  }
}

function localBin(name) {
  const candidate = path.join(process.cwd(), "node_modules", ".bin", name);
  return fs.existsSync(candidate) ? candidate : null;
}

function formatFile(filePath) {
  if (!filePath || !fs.existsSync(filePath)) return;
  const ext = path.extname(filePath).toLowerCase();

  const jsLike = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".json", ".css", ".md"]);
  if (jsLike.has(ext)) {
    const biome = localBin("biome");
    if (biome) {
      execFileSync(biome, ["format", "--write", filePath], { stdio: "ignore" });
      return;
    }
    const prettier = localBin("prettier");
    if (prettier) {
      execFileSync(prettier, ["--write", filePath], { stdio: "ignore" });
      return;
    }
  }

  if (ext === ".py" && commandExists("ruff")) {
    execFileSync("ruff", ["format", filePath], { stdio: "ignore" });
    return;
  }

  if (ext === ".go" && commandExists("gofmt")) {
    execFileSync("gofmt", ["-w", filePath], { stdio: "ignore" });
  }
}

const raw = readStdin().trim();
if (!raw) process.exit(0);

try {
  const payload = JSON.parse(raw);
  const target =
    payload?.tool_input?.file_path ||
    payload?.tool_input?.path ||
    payload?.file_path;
  if (typeof target === "string") {
    formatFile(target);
  }
} catch {
  // Non-JSON stdin or formatting error should not break the agent loop.
}
process.exit(0);
