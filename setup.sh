#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "$0")" && pwd)"
node_release=v24.23.0
runtime="${EDITING_WORKFLOW_HOME:-$HOME/Library/Application Support/Editing Workflow}"
node_bin="$runtime/node-$node_release/bin/node"

if [[ "$(uname -s)" != Darwin ]]; then
  echo 'INCOMPLETE — use setup.ps1 on Windows. The shell installer supports macOS.' >&2
  exit 1
fi

if command -v node >/dev/null && node -e 'const [major, minor] = process.versions.node.split(".").map(Number); process.exit(major > 22 || (major === 22 && minor >= 19) ? 0 : 1)'; then
  node_bin="$(command -v node)"
elif [[ ! -x "$node_bin" ]]; then
  if [[ "${1:-}" == --check ]]; then
    echo 'INCOMPLETE — Node.js is missing.'
    exit 1
  fi
  case "$(uname -m)" in
    arm64) architecture=arm64; checksum=fceeebf57c1f4f18aa6aa92114e60e3a55fa8a31210fffac52a2886b24a957c6 ;;
    x86_64) architecture=x64; checksum=fea7684ed898b204119a840a8283e7062eb61c5a185c1965996d2ebfc36ef666 ;;
    *) echo 'INCOMPLETE — this Mac architecture is unsupported.' >&2; exit 1 ;;
  esac
  mkdir -p "$runtime"
  stage="$(mktemp -d "$runtime/node-install.XXXXXXXX")"
  trap 'rm -rf -- "$stage"' EXIT
  echo 'Downloading Node.js…'
  archive="node-$node_release-darwin-$architecture.tar.gz"
  curl -fsSL --retry 2 --max-time 240 "https://nodejs.org/dist/$node_release/$archive" -o "$stage/$archive"
  printf '%s  %s\n' "$checksum" "$stage/$archive" | shasum -a 256 -c -
  tar -xzf "$stage/$archive" -C "$stage"
  mv "$stage/${archive%.tar.gz}" "$runtime/node-$node_release"
fi

"$node_bin" "$root/scripts/setup.mjs" "$@"
