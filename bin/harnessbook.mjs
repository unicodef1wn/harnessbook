#!/usr/bin/env node
/**
 * Harnessbook CLI (zero-dependency Node 22+ ESM)
 *
 * Commands:
 *   harnessbook list [--tool claude-code|codex] [--pattern <pattern>]
 *   harnessbook inspect <slug>
 *   harnessbook add <slug> [--target <dir>] [--only <cats>] [--dry-run] [--force]
 *   harnessbook doctor [dir]
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const SETUPS_DIR = path.join(REPO_ROOT, "setups");

function printHelp() {
  console.log(`harnessbook - install and audit Claude Code & Codex engineering harnesses

Usage:
  harnessbook list [--tool claude-code|codex] [--pattern <pattern>]
  harnessbook inspect <slug>
  harnessbook add <slug> [--target <dir>] [--only <categories>] [--dry-run] [--force]
  harnessbook doctor [dir]

Categories for --only (comma-separated):
  instructions, hooks, agents, rules, commands, skills, scripts, mcp, config

Examples:
  harnessbook list --tool codex
  harnessbook inspect spotify-honk-claude-code
  harnessbook add andrej-karpathy-agent-rules --only hooks,scripts --dry-run
  harnessbook doctor .`);
}

function unquote(val) {
  const s = val.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

/**
 * Lightweight zero-dependency extractor for top-level setup metadata in meta.yaml.
 */
function readSetupSummary(slug) {
  const metaPath = path.join(SETUPS_DIR, slug, "meta.yaml");
  if (!fs.existsSync(metaPath)) return null;
  const lines = fs.readFileSync(metaPath, "utf8").split(/\r?\n/);

  const meta = {
    id: slug,
    title: slug,
    summary: "",
    author: "",
    pattern: "",
    tools: [],
  };

  let section = null;
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const indent = line.match(/^(\s*)/)[1].length;

    if (indent === 0) {
      section = null;
      const m = line.match(/^([a-z_]+):\s*(.*)$/);
      if (!m) continue;
      const [, key, rest] = m;
      if (key === "title") meta.title = unquote(rest);
      else if (key === "summary") meta.summary = unquote(rest);
      else if (key === "orchestration_pattern") meta.pattern = unquote(rest);
      else if (key === "tools") section = "tools";
      else if (key === "author") section = "author";
    } else if (section === "tools") {
      const m = line.match(/^\s*-\s+(.+)$/);
      if (m) meta.tools.push(unquote(m[1]));
    } else if (section === "author") {
      const m = line.match(/^\s*name:\s+(.+)$/);
      if (m) meta.author = unquote(m[1]);
    }
  }
  return meta;
}

function listSlugs() {
  if (!fs.existsSync(SETUPS_DIR)) return [];
  return fs
    .readdirSync(SETUPS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("."))
    .map((d) => d.name)
    .sort();
}

function walkFiles(dir, baseDir = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, baseDir));
    } else {
      out.push(path.relative(baseDir, full));
    }
  }
  return out.sort();
}

function categorizeFile(relPath) {
  const p = relPath.replace(/\\/g, "/");
  if (p === "CLAUDE.md" || p === "AGENTS.md" || p === "AGENTS.override.md.example") return "instructions";
  if (p === ".claude/settings.json") return "hooks";
  if (p.startsWith(".claude/agents/")) return "agents";
  if (p.startsWith(".claude/rules/")) return "rules";
  if (p.startsWith(".claude/commands/")) return "commands";
  if (p.startsWith(".codex/skills/")) return "skills";
  if (p === ".mcp.json") return "mcp";
  if (p.startsWith("scripts/") || p.startsWith("hack/") || p === "init.sh") return "scripts";
  return "config";
}

function mergeSettingsJson(existing, incoming) {
  const merged = { ...existing };

  if (incoming.permissions) {
    const curPerm = merged.permissions ?? {};
    const allow = Array.from(new Set([...(curPerm.allow ?? []), ...(incoming.permissions.allow ?? [])]));
    const deny = Array.from(new Set([...(curPerm.deny ?? []), ...(incoming.permissions.deny ?? [])]));
    merged.permissions = { ...curPerm, ...(allow.length ? { allow } : {}), ...(deny.length ? { deny } : {}) };
  }

  if (incoming.hooks) {
    const curHooks = { ...(merged.hooks ?? {}) };
    for (const [event, entries] of Object.entries(incoming.hooks)) {
      const existingEntries = Array.isArray(curHooks[event]) ? [...curHooks[event]] : [];
      const seen = new Set(existingEntries.map((e) => JSON.stringify(e)));
      for (const entry of entries) {
        const key = JSON.stringify(entry);
        if (!seen.has(key)) {
          existingEntries.push(entry);
          seen.add(key);
        }
      }
      curHooks[event] = existingEntries;
    }
    merged.hooks = curHooks;
  }

  return merged;
}

function mergeMcpJson(existing, incoming, force) {
  const curServers = { ...(existing.mcpServers ?? {}) };
  for (const [name, cfg] of Object.entries(incoming.mcpServers ?? {})) {
    if (force || !(name in curServers)) {
      curServers[name] = cfg;
    }
  }
  return { ...existing, mcpServers: curServers };
}

function cmdList(args) {
  const toolIdx = args.indexOf("--tool");
  const patternIdx = args.indexOf("--pattern");
  const filterTool = toolIdx !== -1 ? args[toolIdx + 1] : null;
  const filterPattern = patternIdx !== -1 ? args[patternIdx + 1] : null;

  const items = listSlugs()
    .map(readSetupSummary)
    .filter(Boolean)
    .filter((m) => (!filterTool || m.tools.includes(filterTool)))
    .filter((m) => (!filterPattern || m.pattern === filterPattern));

  if (items.length === 0) {
    console.log("No setups matched the filter.");
    return;
  }

  const slugW = Math.max(4, ...items.map((i) => i.id.length));
  const toolW = Math.max(5, ...items.map((i) => i.tools.join(",").length));
  const patW = Math.max(7, ...items.map((i) => i.pattern.length));

  console.log(
    `${"SLUG".padEnd(slugW)}  ${"TOOLS".padEnd(toolW)}  ${"PATTERN".padEnd(patW)}  TITLE`
  );
  console.log(`${"-".repeat(slugW)}  ${"-".repeat(toolW)}  ${"-".repeat(patW)}  -----`);
  for (const item of items) {
    console.log(
      `${item.id.padEnd(slugW)}  ${item.tools.join(",").padEnd(toolW)}  ${item.pattern.padEnd(patW)}  ${item.title}`
    );
  }
}

function cmdInspect(slug) {
  if (!slug) {
    console.error("Usage: harnessbook inspect <slug>");
    process.exit(1);
  }
  const meta = readSetupSummary(slug);
  if (!meta) {
    console.error(`Unknown setup: "${slug}". Run \`harnessbook list\` to see available setups.`);
    process.exit(1);
  }

  const filesDir = path.join(SETUPS_DIR, slug, "files");
  const files = walkFiles(filesDir);

  console.log(`${meta.title} (${meta.id})`);
  console.log(`Author:  ${meta.author}`);
  console.log(`Tools:   ${meta.tools.join(", ")}`);
  console.log(`Pattern: ${meta.pattern}`);
  console.log(`Summary: ${meta.summary}\n`);
  console.log(`Files (${files.length}):`);
  for (const rel of files) {
    const cat = categorizeFile(rel).padEnd(12);
    const lines = fs.readFileSync(path.join(filesDir, rel), "utf8").split(/\r?\n/).length;
    console.log(`  [${cat}] ${rel} (${lines} lines)`);
  }
}

function cmdAdd(args) {
  const slug = args[0];
  if (!slug || slug.startsWith("-")) {
    console.error("Usage: harnessbook add <slug> [--target <dir>] [--only <cats>] [--dry-run] [--force]");
    process.exit(1);
  }

  const filesDir = path.join(SETUPS_DIR, slug, "files");
  if (!fs.existsSync(filesDir)) {
    console.error(`Setup not found: "${slug}". Run \`harnessbook list\` to see available setups.`);
    process.exit(1);
  }

  const targetIdx = args.indexOf("--target");
  const onlyIdx = args.indexOf("--only");
  const targetDir = path.resolve(targetIdx !== -1 && args[targetIdx + 1] ? args[targetIdx + 1] : process.cwd());
  const onlySet =
    onlyIdx !== -1 && args[onlyIdx + 1]
      ? new Set(args[onlyIdx + 1].split(",").map((s) => s.trim()).filter(Boolean))
      : null;
  const dryRun = args.includes("--dry-run");
  const force = args.includes("--force");

  const files = walkFiles(filesDir).filter((rel) => !onlySet || onlySet.has(categorizeFile(rel)));
  if (files.length === 0) {
    console.log("No files matched the requested --only categories.");
    return;
  }

  console.log(`${dryRun ? "[dry-run] " : ""}Installing "${slug}" into ${targetDir}:`);

  for (const rel of files) {
    const src = path.join(filesDir, rel);
    const dst = path.join(targetDir, rel);
    const exists = fs.existsSync(dst);
    const norm = rel.replace(/\\/g, "/");

    if (exists && (norm === ".claude/settings.json" || norm === ".mcp.json")) {
      try {
        const curJson = JSON.parse(fs.readFileSync(dst, "utf8"));
        const newJson = JSON.parse(fs.readFileSync(src, "utf8"));
        const merged =
          norm === ".claude/settings.json"
            ? mergeSettingsJson(curJson, newJson)
            : mergeMcpJson(curJson, newJson, force);
        console.log(`  [merge]     ${rel}`);
        if (!dryRun) {
          fs.writeFileSync(dst, JSON.stringify(merged, null, 2) + "\n", "utf8");
        }
        continue;
      } catch {
        // Fall through to skip/overwrite if existing JSON is invalid
      }
    }

    if (exists && !force) {
      console.log(`  [skip]      ${rel} (already exists; pass --force to overwrite)`);
      continue;
    }

    console.log(`  [${exists ? "overwrite" : "create"}]    ${rel}`);
    if (!dryRun) {
      fs.mkdirSync(path.dirname(dst), { recursive: true });
      fs.copyFileSync(src, dst);
      if (rel.endsWith(".sh") || rel.endsWith(".mjs")) {
        fs.chmodSync(dst, 0o755);
      }
    }
  }
}

function cmdDoctor(dirArg) {
  const targetDir = path.resolve(dirArg || process.cwd());
  console.log(`Harnessbook Doctor: ${targetDir}\n`);

  const findings = [];
  const pass = (msg) => findings.push(["PASS", msg]);
  const warn = (msg) => findings.push(["WARN", msg]);
  const fail = (msg) => findings.push(["FAIL", msg]);

  // 1. Root instruction files and context budget
  let hasRootInstructions = false;
  for (const name of ["CLAUDE.md", "AGENTS.md"]) {
    const p = path.join(targetDir, name);
    if (!fs.existsSync(p)) continue;
    hasRootInstructions = true;
    const lines = fs.readFileSync(p, "utf8").split(/\r?\n/).length;
    if (lines <= 150) {
      pass(`${name} is concise (${lines} lines, limit 150)`);
    } else {
      warn(`${name} has ${lines} lines (>150). Move detail into .claude/rules/ or docs/ to prevent context rot.`);
    }
  }
  if (!hasRootInstructions) {
    warn("No root CLAUDE.md or AGENTS.md found.");
  }

  // 2. .claude/settings.json audit
  const settingsPath = path.join(targetDir, ".claude", "settings.json");
  if (fs.existsSync(settingsPath)) {
    try {
      const raw = fs.readFileSync(settingsPath, "utf8");
      const cfg = JSON.parse(raw);
      pass(".claude/settings.json parses as valid JSON");

      const deny = Array.isArray(cfg.permissions?.deny) ? cfg.permissions.deny : [];
      if (deny.some((d) => String(d).includes(".env"))) {
        pass("permissions.deny protects .env files");
      } else {
        warn("permissions.deny does not block .env reads (add \"Read(.env*)\").");
      }

      if (cfg.hooks && typeof cfg.hooks === "object") {
        for (const [event, groups] of Object.entries(cfg.hooks)) {
          if (!Array.isArray(groups)) continue;
          for (const g of groups) {
            for (const h of g.hooks ?? []) {
              const cmd = String(h.command ?? "");
              const m = cmd.match(/\b(?:node|bash)\s+([^\s'"]+)/);
              if (m) {
                const scriptRel = m[1];
                const scriptAbs = path.resolve(targetDir, scriptRel);
                if (fs.existsSync(scriptAbs)) {
                  pass(`Hook ${event} script exists: ${scriptRel}`);
                } else {
                  fail(`Hook ${event} references missing script: ${scriptRel}`);
                }
              }
            }
          }
        }
      }
    } catch (e) {
      fail(`.claude/settings.json is invalid JSON: ${e.message}`);
    }
  } else {
    warn("No .claude/settings.json found (no deterministic PreToolUse/Stop hooks configured).");
  }

  // 3. Secret literal check in config files
  const secretRe = /\b(sk-ant-[A-Za-z0-9_-]{20,}|sk-(?:proj-|live-)?[A-Za-z0-9_-]{24,}|ghp_[A-Za-z0-9]{20,}|AKIA[0-9A-Z]{16})\b/;
  for (const rel of [".claude/settings.json", ".mcp.json", ".codex/config.toml"]) {
    const full = path.join(targetDir, rel);
    if (!fs.existsSync(full)) continue;
    const text = fs.readFileSync(full, "utf8");
    if (secretRe.test(text)) {
      fail(`Possible hardcoded secret detected in ${rel}. Use environment variable references instead.`);
    }
  }

  // 4. Frontmatter check on .claude/agents/*.md
  const agentsDir = path.join(targetDir, ".claude", "agents");
  if (fs.existsSync(agentsDir)) {
    for (const f of fs.readdirSync(agentsDir)) {
      if (!f.endsWith(".md") || f === "README.md") continue;
      const text = fs.readFileSync(path.join(agentsDir, f), "utf8");
      const fm = text.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (fm && /^name:\s*\S+/m.test(fm[1]) && /^description:\s*\S+/m.test(fm[1])) {
        pass(`.claude/agents/${f} has valid frontmatter`);
      } else {
        fail(`.claude/agents/${f} is missing required YAML frontmatter (name + description).`);
      }
    }
  }

  let failCount = 0;
  let warnCount = 0;
  for (const [level, msg] of findings) {
    if (level === "FAIL") failCount++;
    if (level === "WARN") warnCount++;
    console.log(`[${level}] ${msg}`);
  }

  console.log(`\nSummary: ${findings.length - failCount - warnCount} pass, ${warnCount} warn, ${failCount} fail.`);
  if (failCount > 0) process.exit(1);
}

const [cmd, ...rest] = process.argv.slice(2);
switch (cmd) {
  case "list":
    cmdList(rest);
    break;
  case "inspect":
    cmdInspect(rest[0]);
    break;
  case "add":
    cmdAdd(rest);
    break;
  case "doctor":
    cmdDoctor(rest[0]);
    break;
  case "-h":
  case "--help":
  case undefined:
    printHelp();
    break;
  default:
    console.error(`Unknown command: "${cmd}". Run \`harnessbook --help\`.`);
    process.exit(1);
}
