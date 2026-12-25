#!/usr/bin/env node
/**
 * Repository & Level-1 Setup Validator (Node 26 native TypeScript)
 *
 * Validates every `setups/<slug>/`:
 * 1. `meta.yaml` parses cleanly and satisfies required fields, enums, and graph links.
 * 2. `breakdown.md` and every `artifacts[].path` exist on disk.
 * 3. Level-1 artifact syntax checks:
 *    - `.json` parses via JSON.parse
 *    - `.mjs`/`.js` passes `node --check`
 *    - `.sh` passes `bash -n`
 *    - `.claude/agents/<name>.md` and `.codex/skills/<skill>/SKILL.md` have `name` + `description` frontmatter
 *    - Root `CLAUDE.md` and `AGENTS.md` stay <= 150 lines (context-budget sanity)
 *
 * Usage:
 *   node scripts/validate.ts
 */

import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const ROOT = process.cwd();
const SETUPS_DIR = path.join(ROOT, "setups");
const MAX_INSTRUCTION_LINES = 150;

const VALID_PROVENANCE = new Set(["official", "reconstructed", "hybrid"]);
const VALID_TOOLS = new Set(["claude-code", "codex"]);
const VALID_PATTERNS = new Set([
  "single-agent-loop",
  "parallel-worktrees",
  "plan-execute-review",
  "subagent-delegation",
  "ci-autonomous",
  "multi-tool-handoff",
  "hybrid",
]);
const VALID_ORIGINS = new Set(["verbatim", "excerpt", "reconstructed", "implementation"]);
const VALID_CATEGORIES = new Set([
  "instructions",
  "orchestration",
  "subagents",
  "skills_commands",
  "hooks_guardrails",
  "verification",
  "tooling_mcp",
  "model_routing",
]);

interface SetupMeta {
  id?: string;
  title?: string;
  summary?: string;
  author?: { name?: string; company?: string };
  provenance?: { type?: string; notes?: string };
  sources?: Array<{ title?: string; url?: string; kind?: string }>;
  tools?: string[];
  orchestration_pattern?: string;
  building_blocks?: Array<{ category?: string; title?: string; detail?: string }>;
  workflow?: {
    roles?: Array<{ id?: string; name?: string; responsibility?: string }>;
    steps?: Array<{ id?: string; name?: string; actor?: string; next?: string[] }>;
    stop_conditions?: string[];
    verification?: string[];
  };
  artifacts?: Array<{
    path?: string;
    kind?: string;
    origin?: string;
    description?: string;
  }>;
  tested?: { status?: string };
}

const errors: string[] = [];

function err(slug: string, msg: string) {
  errors.push(`[${slug}] ${msg}`);
}

function parseYaml(filePath: string): SetupMeta {
  // Prefer macOS built-in Ruby YAML, fall back to Python PyYAML (Linux/CI).
  const parsers: Array<[string, string[]]> = [
    ["ruby", ["-ryaml", "-rjson", "-e", "puts JSON.generate(YAML.load_file(ARGV[0]))", filePath]],
    [
      "python3",
      ["-c", "import json, sys, yaml; print(json.dumps(yaml.safe_load(open(sys.argv[1], encoding='utf-8'))))", filePath],
    ],
  ];

  for (const [bin, args] of parsers) {
    try {
      const out = execFileSync(bin, args, {
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      });
      return JSON.parse(out);
    } catch {
      continue;
    }
  }
  throw new Error(`Could not parse YAML (${filePath}): neither ruby nor python3+PyYAML succeeded.`);
}

function checkFrontmatter(slug: string, relPath: string, absPath: string) {
  const text = fs.readFileSync(absPath, "utf8");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) {
    err(slug, `${relPath}: missing YAML frontmatter (--- ... ---).`);
    return;
  }
  const fm = match[1];
  if (!/^name:\s*\S+/m.test(fm)) {
    err(slug, `${relPath}: frontmatter missing required \`name\`.`);
  }
  if (!/^description:\s*\S+/m.test(fm)) {
    err(slug, `${relPath}: frontmatter missing required \`description\`.`);
  }
}

function checkArtifactFile(slug: string, setupDir: string, relPath: string) {
  const absPath = path.join(setupDir, relPath);
  if (!fs.existsSync(absPath)) {
    err(slug, `Artifact missing on disk: ${relPath}`);
    return;
  }

  const ext = path.extname(relPath).toLowerCase();
  const base = path.basename(relPath);

  if (ext === ".json") {
    try {
      JSON.parse(fs.readFileSync(absPath, "utf8"));
    } catch (e) {
      err(slug, `Invalid JSON in ${relPath}: ${(e as Error).message}`);
    }
  } else if (ext === ".mjs" || ext === ".js") {
    try {
      execFileSync(process.execPath, ["--check", absPath], { stdio: "pipe" });
    } catch (e) {
      err(slug, `JS syntax check failed for ${relPath}: ${(e as Error).message}`);
    }
  } else if (ext === ".sh") {
    try {
      execFileSync("bash", ["-n", absPath], { stdio: "pipe" });
    } catch (e) {
      err(slug, `Bash syntax check failed for ${relPath}: ${(e as Error).message}`);
    }
  }

  if (
    (relPath.includes(".claude/agents/") && ext === ".md" && base !== "README.md") ||
    (relPath.includes(".codex/skills/") && base === "SKILL.md")
  ) {
    checkFrontmatter(slug, relPath, absPath);
  }

  if (relPath === "files/CLAUDE.md" || relPath === "files/AGENTS.md") {
    const lines = fs.readFileSync(absPath, "utf8").split(/\r?\n/).length;
    if (lines > MAX_INSTRUCTION_LINES) {
      err(slug, `${relPath} has ${lines} lines (limit ${MAX_INSTRUCTION_LINES}).`);
    }
  }
}

function validateSetup(slug: string) {
  const setupDir = path.join(SETUPS_DIR, slug);
  const metaPath = path.join(setupDir, "meta.yaml");
  const breakdownPath = path.join(setupDir, "breakdown.md");

  if (!fs.existsSync(metaPath)) {
    err(slug, "Missing meta.yaml");
    return;
  }
  if (!fs.existsSync(breakdownPath)) {
    err(slug, "Missing breakdown.md");
  }

  let meta: SetupMeta;
  try {
    meta = parseYaml(metaPath);
  } catch (e) {
    err(slug, (e as Error).message);
    return;
  }

  if (meta.id !== slug) {
    err(slug, `meta.id ("${meta.id}") does not match directory name ("${slug}").`);
  }
  if (!meta.title || meta.title.length < 3) err(slug, "Missing/short title.");
  if (!meta.summary || meta.summary.length < 10) err(slug, "Missing/short summary.");
  if (!meta.author?.name || !meta.author?.company) err(slug, "author.name and author.company are required.");

  if (!meta.provenance?.type || !VALID_PROVENANCE.has(meta.provenance.type)) {
    err(slug, `Invalid provenance.type: "${meta.provenance?.type}".`);
  }
  if (!meta.provenance?.notes) err(slug, "provenance.notes is required.");

  if (!Array.isArray(meta.sources) || meta.sources.length === 0) {
    err(slug, "At least one source is required.");
  }
  if (!Array.isArray(meta.tools) || meta.tools.length === 0 || !meta.tools.every((t) => VALID_TOOLS.has(t))) {
    err(slug, `Invalid tools: ${JSON.stringify(meta.tools)}.`);
  }
  if (!meta.orchestration_pattern || !VALID_PATTERNS.has(meta.orchestration_pattern)) {
    err(slug, `Invalid orchestration_pattern: "${meta.orchestration_pattern}".`);
  }

  if (!Array.isArray(meta.building_blocks) || meta.building_blocks.length === 0) {
    err(slug, "At least one building_block is required.");
  } else {
    for (const bb of meta.building_blocks) {
      if (!bb.category || !VALID_CATEGORIES.has(bb.category)) {
        err(slug, `Invalid building_block category: "${bb.category}".`);
      }
    }
  }

  // Workflow graph integrity
  const roleIds = new Set((meta.workflow?.roles ?? []).map((r) => r.id).filter(Boolean));
  const stepIds = new Set((meta.workflow?.steps ?? []).map((s) => s.id).filter(Boolean));
  if (roleIds.size === 0) err(slug, "workflow.roles must be non-empty.");
  if (stepIds.size === 0) err(slug, "workflow.steps must be non-empty.");

  for (const step of meta.workflow?.steps ?? []) {
    if (!step.actor || !roleIds.has(step.actor)) {
      err(slug, `Step "${step.id}" references unknown actor "${step.actor}".`);
    }
    for (const nextId of step.next ?? []) {
      if (!stepIds.has(nextId)) {
        err(slug, `Step "${step.id}" references unknown next step "${nextId}".`);
      }
    }
  }

  // Artifacts existence & Level-1 syntax checks
  const declaredPaths = new Set<string>();
  if (!Array.isArray(meta.artifacts) || meta.artifacts.length === 0) {
    err(slug, "At least one artifact is required.");
  } else {
    for (const art of meta.artifacts) {
      if (!art.origin || !VALID_ORIGINS.has(art.origin)) {
        err(slug, `Invalid artifact origin "${art.origin}" for ${art.path}.`);
      }
      if (art.path) {
        declaredPaths.add(art.path.replace(/\\/g, "/"));
        checkArtifactFile(slug, setupDir, art.path);
      } else {
        err(slug, "Artifact entry missing path.");
      }
    }
  }

  // Ensure no forgotten files exist under files/ outside meta.yaml artifacts
  const filesRoot = path.join(setupDir, "files");
  if (fs.existsSync(filesRoot)) {
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          walk(full);
        } else {
          const base = path.basename(full);
          if (base === ".gitkeep" || base === "README.md") continue;
          const rel = path.relative(setupDir, full).replace(/\\/g, "/");
          if (!declaredPaths.has(rel)) {
            err(slug, `Unregistered file under files/ (missing from meta.yaml artifacts): ${rel}`);
          }
        }
      }
    };
    walk(filesRoot);
  }
}

function validateRepoHealth() {
  // 1. README.md: no broken local links, no em/en dashes
  const readmePath = path.join(ROOT, "README.md");
  if (fs.existsSync(readmePath)) {
    const readme = fs.readFileSync(readmePath, "utf8");
    if (/[—–]/.test(readme)) {
      err("repo", "README.md contains em/en dashes (— or –). Keep prose dash-free.");
    }
    for (const m of readme.matchAll(/\]\(([^)#]+)\)/g)) {
      const target = m[1];
      if (/^https?:\/\//.test(target)) continue;
      if (!fs.existsSync(path.join(ROOT, target))) {
        err("repo", `README.md contains broken local link: ${target}`);
      }
    }
  }

  // 2. CLI bin/harnessbook.mjs syntax, executable bit, and E2E merge + doctor smoke test
  const cliPath = path.join(ROOT, "bin", "harnessbook.mjs");
  if (!fs.existsSync(cliPath)) return;

  try {
    execFileSync(process.execPath, ["--check", cliPath], { stdio: "pipe" });
  } catch (e) {
    err("repo", `bin/harnessbook.mjs syntax check failed: ${(e as Error).message}`);
    return;
  }

  if (process.platform !== "win32" && !(fs.statSync(cliPath).mode & 0o111)) {
    err("repo", "bin/harnessbook.mjs is missing executable (+x) permission.");
  }

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "harnessbook-validate-"));
  try {
    const listRes = spawnSync(process.execPath, [cliPath, "list"], { encoding: "utf8" });
    if (listRes.status !== 0) {
      err("repo", `CLI \`harnessbook list\` failed: ${listRes.stderr || listRes.stdout}`);
    }

    const add1 = spawnSync(process.execPath, [cliPath, "add", "andrej-karpathy-agent-rules", "--target", tmp], {
      encoding: "utf8",
    });
    const add2 = spawnSync(
      process.execPath,
      [cliPath, "add", "spotify-honk-claude-code", "--only", "hooks,scripts", "--target", tmp],
      { encoding: "utf8" }
    );
    if (add1.status !== 0 || add2.status !== 0) {
      err("repo", `CLI \`harnessbook add\` smoke test failed.`);
    } else {
      const mergedPath = path.join(tmp, ".claude", "settings.json");
      const merged = JSON.parse(fs.readFileSync(mergedPath, "utf8"));
      if ((merged.hooks?.PreToolUse?.length ?? 0) < 2 || (merged.hooks?.Stop?.length ?? 0) < 2) {
        err("repo", "CLI JSON merge did not preserve hooks from both setups.");
      }
      const docRes = spawnSync(process.execPath, [cliPath, "doctor", tmp], { encoding: "utf8" });
      if (docRes.status !== 0) {
        err("repo", `CLI \`harnessbook doctor\` failed on merged repo:\n${docRes.stdout}`);
      }
    }
  } catch (e) {
    err("repo", `CLI smoke test threw error: ${(e as Error).message}`);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (!fs.existsSync(SETUPS_DIR)) {
  console.error("No setups/ directory found.");
  process.exit(1);
}

const slugs = fs
  .readdirSync(SETUPS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("."))
  .map((d) => d.name)
  .sort();

for (const slug of slugs) {
  validateSetup(slug);
}

validateRepoHealth();

if (errors.length > 0) {
  console.error(`\n[validate] FAILED with ${errors.length} error(s):\n`);
  for (const e of errors) console.error(`- ${e}`);
  process.exit(1);
}

console.log(`[validate] OK — ${slugs.length} setup(s) passed schema, graph, and Level-1 artifact checks.`);
