---
description: Autonomous maintenance routine to find and clean dead code, obsolete tests, and stale docs
---

Run a focused autonomous maintenance routine (designed for scheduled or
background execution):

1. **Scope:** Scan the repository for high-confidence dead code (unused exports,
   unreachable modules, obsolete feature flags) and stale docs referencing
   removed files or commands.
2. **Filter conservatively:** Only touch items with clear proof they are unused
   across the repo (verify with search/references, not guesses).
3. **Apply clean, minimal removals:** Keep the diff easy to review in one small
   PR. Do not mix behavioral feature changes into a cleanup routine.
4. **Verify end-to-end:** Run `verify-app` (typecheck, tests, smoke check) and
   confirm zero regressions.
5. **Summarize:** Output a concise list of removed dead code/docs and exact
   verification results.
