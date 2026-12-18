#!/bin/sh
# Construit dist/zen-auto-close-<version>.zip avec uniquement les fichiers
# nécessaires à l'extension (manifest.json à la racine de l'archive).
set -eu
cd "$(dirname "$0")"

version=$(sed -n 's/^[[:space:]]*"version":[[:space:]]*"\([^"]*\)".*/\1/p' manifest.json | head -n 1)
[ -n "$version" ] || { echo "version introuvable dans manifest.json" >&2; exit 1; }

mkdir -p dist
out="dist/zen-auto-close-$version.zip"
rm -f "$out"
zip -X -r "$out" manifest.json rules.js background.js popup.html popup.js _locales icons LICENSE \
  -x '*.DS_Store'
echo "-> $out"
