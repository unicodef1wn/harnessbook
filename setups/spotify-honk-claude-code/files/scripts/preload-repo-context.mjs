#!/usr/bin/env node
/**
 * Spotify Honk Context Preloader (standalone implementation).
 * Scans the repository before a headless agent run and emits a compact JSON
 * dossier (stack, build/lint/test scripts, top-level layout, recent git
 * hotspots) so the agent does not burn 10-15 turns rediscovering repo basics.
 *
 * Usage:
 *   node scripts/preload-repo-context.mjs [--out .honk-context.json]
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const cwd = process.cwd();
const outIdx = process.argv.indexOf("--out");
const outPath = outIdx !== -1 ? process.argv[outIdx + 1] : null;

function exists(rel) {
  return fs.existsSync(path.join(cwd, rel));
}

function readJson(rel) {
  try {
    return JSON.parse(fs.readFileSync(path.join(cwd, rel), "utf8"));
  } catch {
    return null;
  }
}

const stacks = [];
if (exists("package.json")) stacks.push("node");
if (exists("tsconfig.json")) stacks.push("typescript");
if (exists("pom.xml")) stacks.push("java-maven");
if (exists("build.gradle") || exists("build.gradle.kts")) stacks.push("gradle");
if (exists("build.sbt")) stacks.push("scala-sbt");
if (exists("pyproject.toml") || exists("requirements.txt")) stacks.push("python");
if (exists("go.mod")) stacks.push("go");
if (exists("Cargo.toml")) stacks.push("rust");

const pkg = readJson("package.json");
const scripts = pkg?.scripts
  ? Object.fromEntries(
      Object.entries(pkg.scripts).filter(([k]) =>
        /^(build|test|lint|typecheck|check|format)/.test(k)
      )
    )
  : {};

const topLevel = fs
  .readdirSync(cwd, { withFileTypes: true })
  .filter((d) => !d.name.startsWith(".") && d.name !== "node_modules")
  .map((d) => (d.isDirectory() ? `${d.name}/` : d.name))
  .sort()
  .slice(0, 40);

let recentFiles = [];
try {
  const logOut = execFileSync(
    "git",
    ["log", "-n", "15", "--name-only", "--pretty=format:"],
    { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }
  );
  const counts = new Map();
  for (const line of logOut.split(/\r?\n/)) {
    const f = line.trim();
    if (!f) continue;
    counts.set(f, (counts.get(f) || 0) + 1);
  }
  recentFiles = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12)
    .map(([file, touches]) => ({ file, touches }));
} catch {
  // Not a git repo or shallow checkout
}

const context = {
  repo: path.basename(cwd),
  stacks,
  scripts,
  topLevel,
  recentHotspots: recentFiles,
  generatedAt: new Date().toISOString(),
};

const serialized = JSON.stringify(context, null, 2);
if (outPath) {
  fs.writeFileSync(outPath, serialized + "\n", "utf8");
  console.log(`[preload-repo-context] Wrote ${outPath} (${stacks.join(", ") || "unknown stack"})`);
} else {
  console.log(serialized);
}
