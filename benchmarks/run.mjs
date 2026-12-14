import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { cpus, platform, release } from 'node:os'
import { corpus } from './corpus.mjs'

const names = ['Hayasa', 'Prism', 'Highlight.js', 'Shiki JS', 'Shiki WASM']
const versions = Object.fromEntries(['@warenek/hayasa', 'prismjs', 'highlight.js', 'shiki'].map(pkg =>
  [pkg, JSON.parse(readFileSync('node_modules/' + pkg + '/package.json')).version]))
const results = Object.fromEntries([...names, 'Packet control'].map(name => [name, []]))
for (let round = 0; round < names.length; round++) {
  for (let i = 0; i <= names.length; i++) {
    const name = i === names.length ? 'Packet control' : names[(i + round) % names.length]
    console.error(round + 1, name)
    const raw = execFileSync(process.execPath, ['worker.mjs', name], { encoding: 'utf8', timeout: 120000 })
    results[name].push(JSON.parse(raw))
  }
}
console.log(JSON.stringify({
  warmups: Number(process.env.WARMUPS ?? 4),
  host: { platform: platform(), kernel: release(), cpu: cpus()[0].model, node: process.version },
  versions,
  inputs: corpus.map(({ language, content, count }) => ({
    language, count, bytes: Buffer.byteLength(content), sha256: createHash('sha256').update(content).digest('hex'),
  })),
  results,
}, null, 2))
