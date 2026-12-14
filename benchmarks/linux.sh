#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
archive=$(realpath "${1:-../artifacts/hayasa.tgz}")
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cp package.json package-lock.json corpus.mjs run.mjs worker.mjs "$work"
if [[ "${HOLDOUT:-0}" == 1 ]]; then
  cp holdout.mjs "$work/corpus.mjs"
  cp ../lib/shared.js ../src/decode.ts "$work"
fi
(
  cd "$work"
  npm ci --ignore-scripts --no-audit --no-fund --prefer-offline >&2
  mkdir -p node_modules/@warenek/hayasa
  tar -xzf "$archive" -C node_modules/@warenek/hayasa --strip-components=1
  taskset -c "${CPU:-2}" bwrap --unshare-all --setenv WARMUPS "${WARMUPS:-4}" \
    --ro-bind /usr /usr --ro-bind /lib /lib --ro-bind /lib64 /lib64 \
    --ro-bind "$(which node)" /node --proc /proc --dev /dev \
    --ro-bind "$work" /bench --chdir /bench /node run.mjs
)
