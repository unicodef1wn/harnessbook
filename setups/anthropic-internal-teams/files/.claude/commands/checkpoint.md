# /checkpoint

Create a clean local git checkpoint commit before starting a risky refactor or autonomous iteration loop.

## Steps

1. Run `git status --short` and `git diff --stat`.
2. Confirm no secrets, `.env` files, or build artifacts are untracked or staged.
3. Stage intended work and create a clear checkpoint commit:
   `git commit -m "checkpoint: <concise description of current working state>"`
4. Print the short commit hash (`git rev-parse --short HEAD`) so the engineer knows the exact rollback point.
