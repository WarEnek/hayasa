import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const median = values => values.toSorted((a, b) => a - b)[Math.floor(values.length / 2)]
const sum = values => values.reduce((a, b) => a + b, 0)
const read = filename => JSON.parse(readFileSync(filename))
const [short, main] = process.argv.slice(2)
const a = read(short)
const b = read(main)
assert.deepEqual(a.versions, b.versions)
assert.equal(a.node, b.node)
console.log('| Workload (ms) | ' + a.versions.map((v, i) => (i === 2 ? 'Prism ' : 'Hayasa ') + v).join(' | ') + ' |')
console.log('| --- | ---: | ---: | ---: |')
function row(data, label, measure) {
  const times = Object.values(data.results).map(runs => {
    assert.equal(runs.length, 9)
    const values = runs.map(measure)
    assert(values.every(v => v > 0 && Number.isFinite(v)))
    return median(values)
  })
  console.log('| ' + [label, ...times.map(v => v.toFixed(3))].join(' | ') + ' |')
}
row(a, 'Setup only', r => r.setup)
row(a, 'Setup + first source file', r => r.setup + r.times[0])
row(a, 'Setup + all nine files once', r => r.setup + sum(r.times))
row(b, 'Setup + first short JS', r => r.setup + r.times[0])
row(b, 'Setup + all 16 inputs once', r => r.setup + sum(r.times))
row(b, 'Warm 16-input pass', r => median(r.repeated.slice(4).map(sum)))
row(b, 'Warm large CSS', r => median(r.repeated.slice(4).map(pass => pass[13])))
