import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const read = file => JSON.parse(readFileSync(file))
const baseline = read(new URL('results.json', import.meta.url))
const paths = process.argv.slice(2)
assert.equal(paths.length, 3, 'Provide three consecutive result files')
const suites = paths.map(read)
const median = xs => xs.toSorted((a, b) => a - b)[Math.floor(xs.length / 2)]
const sum = xs => xs.reduce((a, b) => a + b, 0)
const engineNames = Object.keys(suites[0].results)
let wins = 0
let passed = true
for (const [index, suite] of suites.entries()) {
  assert.deepEqual(suite.inputs, baseline.inputs)
  assert.equal(suite.warmups ?? 4, 4)
  assert.deepEqual(suite.host, suites[0].host)
  assert.deepEqual(suite.versions, suites[0].versions)
  assert.equal(suite.versions.prismjs, baseline.versions.prismjs)
  const totals = {}
  for (const name of engineNames) {
    const runs = suite.results[name]
    assert.equal(runs.length, 5)
    totals[name] = runs.map(run => {
      assert.equal(run.samples.length, 7)
      for (const pass of run.samples) {
        assert.equal(pass.length, baseline.inputs.length)
        assert(pass.every(ms => Number.isFinite(ms) && ms > 0))
      }
      return median(run.samples.map(sum))
    })
  }
  const hayasa = median(totals.Hayasa)
  const prism = median(totals.Prism)
  const faster = totals.Hayasa.filter((ms, i) => ms < totals.Prism[i]).length
  wins += faster
  passed &&= hayasa <= 0.9 * prism
  console.log(index + 1, hayasa.toFixed(3), prism.toFixed(3), (100 * (1 - hayasa / prism)).toFixed(1) + '%', faster + '/5')
}
console.log('Rounds won', wins, '/ 15')
if (wins < 12 || !passed) process.exitCode = 1
