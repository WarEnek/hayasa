import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const hash = name => createHash('sha256').update(readFileSync(new URL(name, import.meta.url))).digest('hex');
export function fingerprint() {
  return Object.fromEntries(['../../dist/eight.js', '../../dist/eight-compact.js', 'package-lock.json', '../dev12/manifest.json',
    'run.mjs', 'middle.mjs', 'engines.mjs'].map(file => [file, hash(file)]));
}
