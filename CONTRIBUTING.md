# Contributing to Harnessbook

Harnessbook curates high-signal, runnable **Claude Code** and **Codex** setups
from recognizable engineers and engineering teams.

## Source Bar
1. **Primary sources only:** Every setup must link to a real talk (with
   timestamps when applicable), engineering blog, thread, or repository where
   the workflow is concretely shown.
2. **No standalone framework duplicates:** Do not mirror full standalone CLI
   frameworks that already ship their own installable repo. Focus on distilling
   workflows scattered across talks, posts, and guides into clean, drop-in
   harnesses.
3. **Honest attribution:** Tag every file in `artifacts` accurately as
   `verbatim`, `excerpt`, `reconstructed`, or `implementation`. Never fabricate
   private prompts or unstated model names.
4. **Runnable, not boilerplate:** `files/` must contain real, usable configs,
   subagents, skills, hooks, or scripts—not empty placeholder stubs.

## Adding a Setup
1. Copy `templates/setup/` into `setups/<slug>/` and add drop-in files under
   `setups/<slug>/files/`.
2. Fill in `meta.yaml` and `breakdown.md` in English.
3. Run the Level-1 validator and ensure it exits `0`:
   ```bash
   node scripts/validate.ts
   ```
4. Update the table in `README.md` and open a pull request.
