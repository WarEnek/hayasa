import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
const { results } = JSON.parse(readFileSync(process.argv[2] ?? new URL('dev10/browser.json', import.meta.url)))
const names = Object.keys(results.main)
function median(values) {
  const sorted = values.toSorted((a, b) => a - b)
  return (sorted[Math.floor(sorted.length / 2)] + sorted[Math.floor((sorted.length - 1) / 2)]) / 2
}

console.log('| Chrome (ms) | ' + names.join(' | ') + ' |')
console.log('| --- |' + ' ---: |'.repeat(names.length))
for (const [id, data] of Object.entries(results)) {
  const label = id === 'main' ? '16 inputs' : '9 inputs'
  function row(title, measure) {
    const times = names.map(name => {
      assert.equal(data[name].length, 12)
      const samples = data[name].map(run => {
        assert.equal(run.times.length, 12)
        return measure(run)
      })
      assert(samples.every(v => Number.isFinite(v) && v >= 0))
      return median(samples).toFixed(2)
    })
    console.log('| ' + [label + ' · ' + title, ...times].join(' | ') + ' |')
  }
  row('setup + first JS', r => r.first)
  row('setup + first pass', r => r.setup + r.times[0])
  row('warm pass', r => median(r.times.slice(5)))
}
