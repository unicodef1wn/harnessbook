---
description: Autonomous fuzz-testing and crash-hunting routine for high-risk parsers, handlers, and boundaries
---

Run an autonomous fuzzing and crash-hunting pass on `$ARGUMENTS` (or the most
input-heavy parsers, API handlers, and state transitions in `src/`):

1. **Select high-value targets:** Focus on untrusted-input boundaries (parsers,
   serializers, CLI args, HTTP/RPC handlers, regexes, file/path handling).
2. **Generate edge-case & fuzz inputs:** Probe empty/null inputs, huge payloads,
   malformed Unicode, path traversal strings, boundary numbers, concurrency
   races, and malformed JSON/YAML.
3. **Capture concrete crashes only:** Ignore speculative concerns—only report
   reproducible crashes, unhandled exceptions, hangs, or invariant violations.
4. **Minimize & lock in:** For every real failure found, add a minimal,
   deterministic regression test reproducing the exact failing input.
5. **Fix & verify:** Patch the root cause, run `verify-app`, and report the
   exact crashes found, reproducers added, and test results.
