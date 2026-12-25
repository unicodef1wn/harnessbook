# Zsh wrapper modeled on Peter Steinberger's Ghostty + VibeTunnel fleet setup.
# Source from ~/.zshrc:
#   source /path/to/repo/scripts/claude-wrapper.zsh
#
# Automatically tags the terminal / VibeTunnel tab with the current repo & branch
# before launching Claude Code.

claude-fleet() {
  local dir_name branch label
  dir_name="$(basename "$PWD")"
  branch="$(git branch --show-current 2>/dev/null || echo 'no-git')"
  label="${dir_name}:${branch}"

  if command -v vt >/dev/null 2>&1; then
    vt title "claude ${label}" >/dev/null 2>&1 || true
  fi
  printf '\033]0;claude %s\007' "$label"

  command claude "$@"
}
