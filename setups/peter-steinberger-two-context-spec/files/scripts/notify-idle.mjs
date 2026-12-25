#!/usr/bin/env node
/**
 * Claude Code Notification hook: alerts the orchestrator when one of 3-8
 * parallel worktree agents becomes idle or requests input.
 * Updates VibeTunnel title (if `vt` is installed) and rings terminal bell /
 * macOS notification without stealing window focus.
 */

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const raw = fs.readFileSync(0, "utf8").trim();
let message = "Waiting for input";
if (raw) {
  try {
    const payload = JSON.parse(raw);
    if (payload.message) message = String(payload.message).slice(0, 120);
  } catch {
    // Ignore malformed stdin
  }
}

const label = path.basename(process.cwd());
try {
  execFileSync("vt", ["title", `[WAIT] ${label}`], { stdio: "ignore" });
} catch {
  // vt is optional
}

// Terminal bell for Ghostty / VibeTunnel tab attention
process.stdout.write("\x07");

if (process.platform === "darwin" && process.env.DISABLE_MACOS_NOTIFY !== "1") {
  const safeMsg = message.replace(/["\\]/g, " ");
  const safeLabel = label.replace(/["\\]/g, " ");
  try {
    execFileSync(
      "osascript",
      ["-e", `display notification "${safeMsg}" with title "Claude Fleet: ${safeLabel}"`],
      { stdio: "ignore" }
    );
  } catch {
    // Notification permissions are optional
  }
}

process.exit(0);
