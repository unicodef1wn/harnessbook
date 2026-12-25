<!-- RECONSTRUCTED role summary based on Boris Cherny's X thread.
     Exact private subagent prompts were not published. -->

# Per-PR Subagents Pattern

Place project-scoped subagents in `.claude/agents/<name>.md` to automate repeatable
post-implementation steps without filling the main session's context window.

## Documented Subagent Roles

1. **`code-simplifier`**
   - **When:** After primary implementation is complete.
   - **Job:** Review the diff and simplify/clean up code while preserving behavior.

2. **`verify-app`**
   - **When:** Before opening or updating a pull request.
   - **Job:** Run detailed end-to-end verification instructions (app boot, smoke flows, test suite) and report pass/fail with concrete evidence.
