#!/usr/bin/env bash
set -euo pipefail

# Create an isolated git worktree for a parallel Claude Code session.
# Usage: ./scripts/worktree-spawn.sh <task-slug> [base-branch]

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <task-slug> [base-branch]" >&2
  exit 1
fi

TASK_SLUG="$1"
BASE_BRANCH="${2:-main}"

if [[ ! "$TASK_SLUG" =~ ^[a-zA-Z0-9._/-]+$ ]]; then
  echo "Error: task slug contains unsupported characters: $TASK_SLUG" >&2
  exit 1
fi

REPO_ROOT="$(git rev-parse --show-toplevel)"
REPO_NAME="$(basename "$REPO_ROOT")"
WORKTREE_BASE="$(dirname "$REPO_ROOT")/${REPO_NAME}-worktrees"
SAFE_DIR_NAME="${TASK_SLUG//\//-}"
TARGET_DIR="${WORKTREE_BASE}/${SAFE_DIR_NAME}"

mkdir -p "$WORKTREE_BASE"

if [[ -d "$TARGET_DIR" ]]; then
  echo "Worktree already exists: $TARGET_DIR"
  exit 0
fi

if git show-ref --verify --quiet "refs/heads/${TASK_SLUG}"; then
  git worktree add "$TARGET_DIR" "$TASK_SLUG"
else
  git worktree add -b "$TASK_SLUG" "$TARGET_DIR" "$BASE_BRANCH"
fi

echo "Created worktree: $TARGET_DIR (branch: $TASK_SLUG)"
echo "Next: cd \"$TARGET_DIR\" && claude"
