#!/usr/bin/env node
/**
 * Long-Running Harness Handoff Guard (Zero-Dependency Node ESM)
 *
 * Mechanically enforces Anthropic Engineering's long-running agent invariants:
 * 1. `feature_list.json` exists, is valid JSON, and every item has
 *    { id, category, description, steps[], passes: boolean }.
 * 2. `claude-progress.txt` exists and is non-empty.
 * 3. `init.sh` exists.
 * 4. Git anti-tamper guard (when HEAD:feature_list.json exists):
 *    - Fails if any previously committed feature `id` was deleted.
 *    - Fails if any existing feature's `steps` or `description` was weakened/edited.
 *    (Only flipping `passes` or appending new features is permitted.)
 *
 * Usage:
 *   node scripts/verify-handoff.mjs          # full handoff check (used by Stop hook)
 *   node scripts/verify-handoff.mjs --boot   # boot check (skips git anti-tamper diff)
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const IS_BOOT = process.argv.includes("--boot");

const violations = [];

function fail(rule, file, message, remediation) {
  violations.push({ rule, file, message, remediation });
}

function readJson(filePath, relName) {
  if (!fs.existsSync(filePath)) {
    fail(
      "harness/missing-file",
      relName,
      `${relName} does not exist.`,
      `Run the Initializer Agent to generate ${relName} before coding.`
    );
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    fail(
      "harness/invalid-json",
      relName,
      `${relName} is not valid JSON: ${err.message}`,
      `Fix JSON syntax errors in ${relName} without removing existing features.`
    );
    return null;
  }
}

function validateFeatureList(features) {
  if (!Array.isArray(features) || features.length === 0) {
    fail(
      "feature-list/non-empty-array",
      "feature_list.json",
      "feature_list.json must be a non-empty JSON array of features.",
      "Populate feature_list.json with granular, testable features (all starting with passes: false)."
    );
    return;
  }

  const seenIds = new Set();
  features.forEach((item, idx) => {
    const label = `feature_list.json[${idx}]`;
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      fail("feature-list/item-object", label, "Entry must be an object.", "Use { id, category, description, steps, passes }.");
      return;
    }
    if (typeof item.id !== "string" || item.id.trim() === "") {
      fail("feature-list/id", label, "Missing non-empty string `id`.", 'Add a stable unique string id, e.g. "feat-001".');
    } else if (seenIds.has(item.id)) {
      fail("feature-list/unique-id", label, `Duplicate feature id "${item.id}".`, "Ensure every feature has a unique id.");
    } else {
      seenIds.add(item.id);
    }
    if (typeof item.category !== "string" || item.category.trim() === "") {
      fail("feature-list/category", label, "Missing non-empty string `category`.", 'Add a category such as "functional" or "ui".');
    }
    if (typeof item.description !== "string" || item.description.trim() === "") {
      fail("feature-list/description", label, "Missing non-empty string `description`.", "Describe the observable user-facing feature.");
    }
    if (!Array.isArray(item.steps) || item.steps.length === 0 || !item.steps.every((s) => typeof s === "string" && s.trim() !== "")) {
      fail("feature-list/steps", label, "`steps` must be a non-empty array of strings.", "List concrete end-to-end verification steps.");
    }
    if (typeof item.passes !== "boolean") {
      fail("feature-list/passes", label, "`passes` must be a boolean.", 'Set "passes": false until end-to-end verification succeeds.');
    }
  });
}

function checkGitIntegrity(currentFeatures) {
  if (IS_BOOT || !Array.isArray(currentFeatures)) return;

  let headRaw;
  try {
    headRaw = execFileSync("git", ["show", "HEAD:feature_list.json"], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });
  } catch {
    // No git repo or feature_list.json not committed yet — skip git diff guard.
    return;
  }

  let headFeatures;
  try {
    headFeatures = JSON.parse(headRaw);
  } catch {
    return;
  }
  if (!Array.isArray(headFeatures)) return;

  const currentById = new Map(currentFeatures.filter((f) => f && f.id).map((f) => [f.id, f]));

  for (const prev of headFeatures) {
    if (!prev || !prev.id) continue;
    const curr = currentById.get(prev.id);
    if (!curr) {
      fail(
        "feature-list/no-deletion",
        "feature_list.json",
        `Committed feature "${prev.id}" was deleted.`,
        `Restore "${prev.id}" from HEAD:feature_list.json. Never delete features to make checks pass.`
      );
      continue;
    }
    if (curr.description !== prev.description) {
      fail(
        "feature-list/no-description-edit",
        "feature_list.json",
        `Description for "${prev.id}" was modified.`,
        `Restore the original description for "${prev.id}" from HEAD. Only update the "passes" field after verification.`
      );
    }
    if (JSON.stringify(curr.steps) !== JSON.stringify(prev.steps)) {
      fail(
        "feature-list/no-steps-edit",
        "feature_list.json",
        `Verification steps for "${prev.id}" were modified.`,
        `Restore the original steps for "${prev.id}" from HEAD. Never weaken or alter test steps.`
      );
    }
  }
}

function checkSupportingFiles() {
  const progressPath = path.join(ROOT, "claude-progress.txt");
  if (!fs.existsSync(progressPath) || fs.readFileSync(progressPath, "utf8").trim().length === 0) {
    fail(
      "harness/progress-log",
      "claude-progress.txt",
      "claude-progress.txt is missing or empty.",
      "Append a shift summary to claude-progress.txt before ending the session."
    );
  }

  const initPath = path.join(ROOT, "init.sh");
  if (!fs.existsSync(initPath)) {
    fail(
      "harness/init-script",
      "init.sh",
      "init.sh is missing.",
      "Create an executable init.sh that boots the dev environment and runs a smoke check."
    );
  }
}

const features = readJson(path.join(ROOT, "feature_list.json"), "feature_list.json");
if (features !== null) {
  validateFeatureList(features);
  checkGitIntegrity(features);
}
checkSupportingFiles();

if (violations.length > 0) {
  console.error(`\n[verify-handoff] FAILED with ${violations.length} violation(s):\n`);
  for (const v of violations) {
    console.error(`- [${v.rule}] ${v.file}`);
    console.error(`  Problem:     ${v.message}`);
    console.error(`  Remediation: ${v.remediation}\n`);
  }
  process.exit(1);
}

const passing = features.filter((f) => f.passes).length;
console.log(
  `[verify-handoff] OK — ${passing}/${features.length} features passing, harness files intact.`
);
