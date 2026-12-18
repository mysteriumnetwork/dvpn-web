#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")/.." && pwd)"
version="${1:-0.0.0-snapshot}"

if [ ! -f "$root/build/index.html" ]; then
  echo "build/index.html missing, run yarn build first" >&2
  exit 1
fi

rm -rf "$root/go/assets"
cp -R "$root/build" "$root/go/assets"
printf '{"version":"%s"}\n' "$version" > "$root/go/version.json"
echo "embedded build into go/assets, version $version"
