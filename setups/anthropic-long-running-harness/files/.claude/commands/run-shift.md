---
description: Run one shift of the long-running two-agent harness (initializer if uninitialized, otherwise one coding-worker increment)
---

Check whether `feature_list.json` exists and contains project features (not only
placeholder examples) and whether `claude-progress.txt` records an Initializer
session:

1. If the project has **not** been initialized yet:
   - Delegate to the `initializer` subagent with the user's specification: `$ARGUMENTS`.
2. If the project **is** already initialized:
   - Delegate to the `coding-worker` subagent to execute exactly **one**
     incremental shift (boot ritual -> fix baseline if broken -> implement one
     `"passes": false` feature -> verify end-to-end -> `node scripts/verify-handoff.mjs`
     -> update `claude-progress.txt` -> clean git commit).
   - Pass any extra user focus or priority notes: `$ARGUMENTS`.

After the subagent finishes, report:
- Which shift ran (`initializer` or `coding-worker`)
- Feature ID completed (if any) and remaining `passes: false` count
- Exact output of `node scripts/verify-handoff.mjs`
