import { readFileSync } from 'node:fs'
const { results, inputs } = JSON.parse(readFileSync(process.argv[2] ?? new URL('results.json', import.meta.url)))
const engines = Object.keys(results)
function median(data) {
  return data.toSorted((a, b) => a - b)[Math.floor(data.length / 2)]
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
warm('All 8 short snippets', input => input.count === 1)
warm('All 8 larger files', input => input.count === 64)
warm('All 16 inputs', () => true)
for (const input of inputs.filter(x => x.count === 64)) {
  warm(input.language + ' (' + input.bytes + ' B)', item => item === input)
}
