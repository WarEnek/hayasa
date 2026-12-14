#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
data=$(realpath "$1")
previous=$(realpath "$2")
current=$(realpath "$3")
work=$(mktemp -d)
trap 'rm -rf -- "$work"' EXIT
cp package.json package-lock.json catalog.mjs dev12/manifest.json ../src/languages.json "$work"
cp "$data" "$work/data.json"
if [[ ${4:-} == --extra ]]; then cp dev14/extra.json "$work/manifest.json"; fi
(
  cd "$work"
  npm ci --ignore-scripts --no-audit --no-fund --prefer-offline >&2
  mkdir base candidate
  tar xzf "$previous" --strip-components=2 -C base package/dist
  tar xzf "$current" --strip-components=2 -C candidate package/dist
)
mkdir -p dev14
for offset in 0 79 158; do
  engines=(hayasa prism hljs base js wasm)
  if [[ $offset == 79 ]]; then engines=(wasm js base hljs prism hayasa); fi
  if [[ $offset == 158 ]]; then engines=(hljs base js wasm hayasa prism); fi
  engines=(paired "${engines[@]}")
  prefix=''
  if [[ ${4:-} == --extra ]]; then
    prefix='extra-'
    engines=(paired)
  elif [[ ${4:-} == --matched ]]; then
    prefix='matched-'
    engines=(hayasa prism)
    if [[ $offset == 79 ]]; then engines=(prism hayasa); fi
  fi
  for engine in "${engines[@]}"; do
    echo "$offset $engine" >&2
    taskset -c "${CPU:-2,3}" bwrap --unshare-all \
      --ro-bind /usr /usr --ro-bind /lib /lib --ro-bind /lib64 /lib64 \
      --ro-bind "$(which node)" /node --proc /proc --dev /dev \
      --ro-bind "$work" /bench --chdir /bench /node catalog.mjs "$engine" "$offset" "${4:-}" > "dev14/$prefix$engine-$offset.json"
  done
done
