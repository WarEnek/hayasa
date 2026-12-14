import { readFileSync } from 'node:fs'
import assert from 'node:assert/strict'
const paths = process.argv.slice(2)
if (!paths.length) {
  for (const i of [1, 2, 3]) paths.push(new URL('dev11/' + i + '.json', import.meta.url))
}
const [{ results, inputs, versions, warmups = 4 }, ...rest] = paths.map(path => JSON.parse(readFileSync(path)))
const engines = Object.keys(results)
for (const suite of rest) {
  assert.deepEqual(suite.inputs, inputs)
  assert.deepEqual(suite.versions, versions)
  assert.equal(suite.warmups ?? 4, warmups)
  for (const name of engines) results[name].push(...suite.results[name])
}
function median(data) {
  const values = data.toSorted((a, b) => a - b)
  return (values[Math.floor((data.length - 1) / 2)] + values[Math.floor(data.length / 2)]) / 2
}
function row(title, measure) {
  const values = Object.values(results).map(runs => median(runs.map(measure)))
  const best = Math.min(...values)
  const cells = values.map(ms => ms === best ? '**' + ms.toFixed(3) + '**' : ms.toFixed(3))
  console.log('| ' + [title, ...cells].join(' | ') + ' |')
}
function warm(label, matches) {
  row(label, run => median(run.samples.map(pass =>
    pass.reduce((sum, ms, i) => sum + (matches(inputs[i]) ? ms : 0), 0))))
}
console.log('| Workload (ms) | ' + engines.join(' | ') + ' |')
console.log('| --- |' + ' ---: |'.repeat(engines.length))
row('First JS including setup', run => run.cold)
const larger = inputs.filter(x => x.count === 64)
if (larger.length) {
  warm('All 8 short snippets', input => input.count === 1)
  warm('All 8 larger files', input => input.count === 64)
}
warm('All ' + inputs.length + ' inputs', () => true)
for (const input of larger.length ? larger : inputs) {
  warm(input.language + ' (' + input.bytes + ' B)', item => item === input)
}
