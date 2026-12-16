#!/usr/bin/env bash
set -euo pipefail

repo="$(cd "$(dirname "$0")/.." && pwd)"

link() {
  local source="$1" target="$2"

  if [[ -e "$target" && ! -L "$target" ]]; then
    echo "Stopped: $target exists and isn't a link. Move it away, then run this again." >&2
    exit 1
  fi

  mkdir -p "$(dirname "$target")"
  ln -sfn "$source" "$target"
  echo "Linked $target"
}

for skill in "$repo"/skills/*/; do
  link "${skill%/}" "$HOME/.claude/skills/$(basename "$skill")"
done

link "$repo/rules" "$HOME/.claude/rules/taya-dev-standards"
