---
description: Verify working tree, create a clean commit, push branch, and open or update a GitHub PR
---

Execute the standard per-PR shipping workflow:

1. Run `git status --short` and `git diff --stat`. If there are no changes,
   stop and inform the user.
2. Delegate to the `verify-app` subagent first. If `verify-app` returns `FAIL`,
   stop and report the failures instead of committing broken code.
3. Stage relevant files (never stage `.env`, credentials, or untracked build
   junk) and create a concise, conventional commit message describing **why**
   the change was made.
4. Push the current branch to `origin` (`git push -u origin HEAD`).
5. Check if a PR already exists (`gh pr view --json url 2>/dev/null`); if not,
   create one with `gh pr create` including a short summary and the exact
   verification output from `verify-app`.
6. Return the PR URL.
