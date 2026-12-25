#!/usr/bin/env bash
set -euo pipefail

# Spawn isolated git worktrees for parallel Claude Code sessions and label
# terminal/VibeTunnel tabs so each worker is immediately identifiable.
#
# Usage:
#   ./scripts/vt-fleet.sh <task-slug-1> [task-slug-2 ...]

if [ "$#" -lt 1 ]; then
  echo "Usage: $0 <task-slug-1> [task-slug-2 ...]" >&2
  exit 1
fi

REPO_ROOT="$(git rev-parse --show-toplevel)"
PARENT_DIR="$(dirname "$REPO_ROOT")"
REPO_NAME="$(basename "$REPO_ROOT")"

set_title() {
  local label="$1"
  if command -v vt >/dev/null 2>&1; then
    vt title "$label" >/dev/null 2>&1 || true
  fi
  printf '\033]0;%s\007' "$label"
}

for slug in "$@"; do
  branch="feat/${slug}"
  wt_dir="${PARENT_DIR}/${REPO_NAME}-${slug}"

  if [ ! -d "$wt_dir" ]; then
    if git show-ref --verify --quiet "refs/heads/${branch}"; then
      git worktree add "$wt_dir" "$branch"
    else
      git worktree add -b "$branch" "$wt_dir"
    fi
  fi

  if [ -f "${REPO_ROOT}/.worktreeinclude" ]; then
    while IFS= read -r rel || [ -n "$rel" ]; do
      case "$rel" in
        ""|\#*) continue ;;
      esac
      if [ -f "${REPO_ROOT}/${rel}" ] && [ ! -f "${wt_dir}/${rel}" ]; then
        mkdir -p "$(dirname "${wt_dir}/${rel}")"
        cp "${REPO_ROOT}/${rel}" "${wt_dir}/${rel}"
      fi
    done < "${REPO_ROOT}/.worktreeinclude"
  fi

  set_title "claude:${slug}"
  echo "[vt-fleet] Ready: ${wt_dir} (branch: ${branch})"
  echo "  cd \"${wt_dir}\" && claude \"/ship ${slug}\""
done
