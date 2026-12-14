#!/usr/bin/env bash
set -euo pipefail
previous=$(realpath "$1")
candidate=$(realpath "$2")
cd "$(dirname "$0")"
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cp package.json package-lock.json short.mjs holdout.mjs ../lib/shared.js ../src/decode.ts "$work"
repeats=0
if [[ "${MAIN:-0}" == 1 ]]; then
  cp corpus.mjs "$work/holdout.mjs"
  repeats=11
fi
(
  cd "$work"
  npm ci --ignore-scripts --no-audit --no-fund --prefer-offline >&2
  mkdir -p node_modules/@warenek/{previous,hayasa}
  tar -xzf "$previous" -C node_modules/@warenek/previous --strip-components=1
  tar -xzf "$candidate" -C node_modules/@warenek/hayasa --strip-components=1
  taskset -c "${CPU:-2}" bwrap --unshare-all --setenv REPEATS "$repeats" \
    --ro-bind /usr /usr --ro-bind /lib /lib --ro-bind /lib64 /lib64 \
    --ro-bind "$(which node)" /node --proc /proc --dev /dev \
    --ro-bind "$work" /bench --chdir /bench /node short.mjs
)
