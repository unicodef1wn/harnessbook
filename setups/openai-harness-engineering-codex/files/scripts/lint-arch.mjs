#!/usr/bin/env node
/**
 * Structural & Harness Linter (Zero-Dependency Node ESM)
 *
 * Implements OpenAI Harness Engineering's mechanical enforcement pattern:
 * 1. Keeps AGENTS.md short (table of contents, not an encyclopedia).
 * 2. Verifies every `docs/...` path referenced in AGENTS.md exists on disk.
 * 3. Enforces forward-only layer dependencies inside `src/`:
 *      types -> config -> repo -> service -> runtime -> ui
 *    (with `providers` allowed as a cross-cutting adapter layer for service/runtime/ui).
 * 4. Prints actionable REMEDIATION instructions on every violation so Codex
 *    can self-correct in the same loop without human hand-holding.
 *
 * Usage:
 *   node scripts/lint-arch.mjs
 */

import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const MAX_AGENTS_LINES = 120;

const LAYERS = ["types", "config", "repo", "service", "runtime", "ui"];
const LAYER_RANK = new Map(LAYERS.map((name, idx) => [name, idx]));
const PROVIDERS_ALLOWED_CONSUMERS = new Set(["service", "runtime", "ui", "providers"]);
const CODE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);

const violations = [];

function addViolation({ rule, file, message, remediation }) {
  violations.push({ rule, file, message, remediation });
}

function checkAgentsMap() {
  const agentsPath = path.join(ROOT, "AGENTS.md");
  if (!fs.existsSync(agentsPath)) {
    addViolation({
      rule: "agents-map/exists",
      file: "AGENTS.md",
      message: "Root AGENTS.md is missing.",
      remediation:
        "Create a concise root AGENTS.md (~80-100 lines) acting as a table of contents into docs/ and verification commands.",
    });
    return;
  }

  const content = fs.readFileSync(agentsPath, "utf8");
  const lineCount = content.split(/\r?\n/).length;

  if (lineCount > MAX_AGENTS_LINES) {
    addViolation({
      rule: "agents-map/max-lines",
      file: "AGENTS.md",
      message: `AGENTS.md is ${lineCount} lines (limit: ${MAX_AGENTS_LINES}).`,
      remediation:
        "Move detailed specs, rules, or checklists into docs/<topic>.md and keep only a 1-line pointer in AGENTS.md.",
    });
  }

  // Verify backticked docs/... references actually exist.
  const docRefs = new Set();
  const refRegex = /`(docs\/[A-Za-z0-9._/-]+)`/g;
  for (const match of content.matchAll(refRegex)) {
    docRefs.add(match[1]);
  }

  for (const relDocPath of docRefs) {
    const cleanRel = relDocPath.replace(/\/$/, "");
    const absDocPath = path.join(ROOT, cleanRel);
    if (!fs.existsSync(absDocPath)) {
      addViolation({
        rule: "agents-map/broken-doc-link",
        file: "AGENTS.md",
        message: `Referenced path \`${relDocPath}\` does not exist.`,
        remediation: `Either create \`${relDocPath}\` or update/remove the stale pointer in AGENTS.md.`,
      });
    }
  }
}

function walkFiles(dir, acc = []) {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "dist") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, acc);
    } else if (CODE_EXTENSIONS.has(path.extname(entry.name))) {
      acc.push(full);
    }
  }
  return acc;
}

function extractSpecifiers(source) {
  const specs = [];
  const patterns = [
    /\bimport\s+(?:type\s+)?[\s\S]*?\bfrom\s+["']([^"']+)["']/g,
    /\bexport\s+(?:type\s+)?[\s\S]*?\bfrom\s+["']([^"']+)["']/g,
    /\bimport\s*\(\s*["']([^"']+)["']\s*\)/g,
    /\brequire\s*\(\s*["']([^"']+)["']\s*\)/g,
  ];
  for (const regex of patterns) {
    for (const match of source.matchAll(regex)) {
      specs.push(match[1]);
    }
  }
  return specs;
}

function getLayer(absPath, srcDir) {
  const rel = path.relative(srcDir, absPath);
  if (rel.startsWith("..")) return null;
  const top = rel.split(path.sep)[0];
  if (LAYER_RANK.has(top) || top === "providers") return top;
  return null;
}

function resolveImportTarget(fromFile, specifier, srcDir) {
  if (specifier.startsWith(".")) {
    return path.resolve(path.dirname(fromFile), specifier);
  }
  // Support common `@/` or `src/` aliases pointing to srcDir.
  if (specifier.startsWith("@/")) {
    return path.join(srcDir, specifier.slice(2));
  }
  if (specifier.startsWith("src/")) {
    return path.join(srcDir, specifier.slice(4));
  }
  return null;
}

function checkLayerBoundaries() {
  const srcDir = path.join(ROOT, "src");
  if (!fs.existsSync(srcDir)) {
    // Allow repos that haven't scaffolded src/ yet without failing AGENTS.md checks.
    return;
  }

  const files = walkFiles(srcDir);
  for (const file of files) {
    const sourceLayer = getLayer(file, srcDir);
    if (!sourceLayer) continue;

    const relFile = path.relative(ROOT, file);
    const content = fs.readFileSync(file, "utf8");
    const specifiers = extractSpecifiers(content);

    for (const spec of specifiers) {
      const resolved = resolveImportTarget(file, spec, srcDir);
      if (!resolved) continue;

      const targetLayer = getLayer(resolved, srcDir);
      if (!targetLayer || targetLayer === sourceLayer) continue;

      if (targetLayer === "providers") {
        if (!PROVIDERS_ALLOWED_CONSUMERS.has(sourceLayer)) {
          addViolation({
            rule: "arch/providers-boundary",
            file: relFile,
            message: `Layer "${sourceLayer}" cannot import from "providers" (specifier: "${spec}").`,
            remediation: `Keep "${sourceLayer}" pure. Pass provider behavior via dependency injection from service/runtime, or move shared contracts into src/types/.`,
          });
        }
        continue;
      }

      if (sourceLayer === "providers") {
        // Providers may only depend on lower foundational layers (types, config).
        const targetRank = LAYER_RANK.get(targetLayer);
        if (targetRank > LAYER_RANK.get("config")) {
          addViolation({
            rule: "arch/providers-upstream",
            file: relFile,
            message: `"providers" cannot import higher layer "${targetLayer}" (specifier: "${spec}").`,
            remediation: `Extract the shared interface into src/types/ so both "providers" and "${targetLayer}" depend on src/types/.`,
          });
        }
        continue;
      }

      const sourceRank = LAYER_RANK.get(sourceLayer);
      const targetRank = LAYER_RANK.get(targetLayer);
      if (targetRank > sourceRank) {
        const moveTarget =
          sourceLayer === "types" ? '"src/types/"' : `"src/${sourceLayer}/" or "src/types/"`;
        addViolation({
          rule: "arch/layer-direction",
          file: relFile,
          message: `Forbidden upward import: "${sourceLayer}" -> "${targetLayer}" (specifier: "${spec}").`,
          remediation: `Dependencies must flow forward (${LAYERS.join(" -> ")}). Move shared types/helpers down into ${moveTarget}, or invert control from "src/${targetLayer}/".`,
        });
      }
    }
  }
}

checkAgentsMap();
checkLayerBoundaries();

if (violations.length > 0) {
  console.error(`\n[lint-arch] FAILED with ${violations.length} violation(s):\n`);
  for (const v of violations) {
    console.error(`- [${v.rule}] ${v.file}`);
    console.error(`  Problem:     ${v.message}`);
    console.error(`  Remediation: ${v.remediation}\n`);
  }
  process.exit(1);
}

console.log("[lint-arch] OK — AGENTS.md map and src/ layer boundaries passed.");
