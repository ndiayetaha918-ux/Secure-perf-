#!/usr/bin/env bash
# Installs the design skills used to build this site into .claude/skills (project scope).
# Taste Skill (Leonxlnx/taste-skill), Impeccable (pbakaus/impeccable), UI Skills (ibelick/skills).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
TMP="$(mktemp -d)"
DEST="$ROOT/.claude/skills"
mkdir -p "$DEST"
git clone --depth 1 -q https://github.com/pbakaus/impeccable.git "$TMP/impeccable"
git clone --depth 1 -q https://github.com/Leonxlnx/taste-skill.git "$TMP/taste-skill"
git clone --depth 1 -q https://github.com/ibelick/skills.git "$TMP/ibelick"
rm -rf "$DEST/impeccable" "$DEST/design-taste-frontend"
cp -r "$TMP/impeccable/.claude/skills/impeccable" "$DEST/impeccable"
cp -r "$TMP/taste-skill/skills/taste-skill" "$DEST/design-taste-frontend"
for s in baseline-ui fixing-motion-performance fixing-accessibility improve-ui; do
  rm -rf "$DEST/$s"; cp -r "$TMP/ibelick/skills/$s" "$DEST/$s"
done
rm -rf "$TMP"
echo "Design skills installed in $DEST"
