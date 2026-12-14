import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { corpus, languages } from './holdout.mjs'

// Measure a short session from the first import. No warm-up or reference
// renders are allowed before the clock starts.
async function load(name) {
  if (name === 'Prism') {
    const { default: prism } = await import('prismjs')
    const { default: loadLanguages } = await import('prismjs/components/index.js')
    loadLanguages(languages.filter(lang => !prism.languages[lang]))
    return ({ language, content }) => '<pre><code>' +
      prism.highlight(content, prism.languages[language], language) + '</code></pre>'
  }
  const { renderHtml } = await import(name + '/html')
  return ({ language, content }) => renderHtml({ language, content, theme: 'dark' })
}

async function session(name) {
  const start = performance.now()
  const render = await load(name)
  const setup = performance.now() - start
  const output = []
  const times = []
  for (const input of corpus) {
    const before = performance.now()
    const html = render(input)
    Buffer.byteLength(html)
    times.push(performance.now() - before)
    output.push(html)
  }
  const repeated = []
  for (let pass = 0; pass < Number(process.env.REPEATS); pass++) {
    const row = []
    for (const [i, input] of corpus.entries()) {
      const before = performance.now()
      const html = render(input)
      Buffer.byteLength(html)
      row.push(performance.now() - before)
      assert.equal(html, output[i])
    }
    repeated.push(row)
  }
  const { parseFragment } = await import('parse5')
  function text(node) {
    return node.nodeName === '#text' ? node.value : node.childNodes.map(text).join('')
  }
  for (const [i, html] of output.entries()) {
    assert.match(html, /<span[ >]/)
    assert.equal(text(parseFragment(html)), corpus[i].content)
  }
  const hash = createHash('sha256').update(JSON.stringify(output)).digest('hex')
  console.log(JSON.stringify({ setup, times, hash, repeated }))
}

function compare() {
  const engines = ['@warenek/previous', '@warenek/hayasa', 'Prism']
  const results = Object.fromEntries(engines.map(name => [name, []]))
  const versions = engines.map(name => JSON.parse(readFileSync(
    'node_modules/' + (name === 'Prism' ? 'prismjs' : name) + '/package.json')).version)
  for (let i = 0; i < 9; i++) {
    for (const name of engines) {
      const raw = execFileSync(process.execPath, ['short.mjs', name], { encoding: 'utf8', timeout: 30000 })
      results[name].push(JSON.parse(raw))
    }
    assert.equal(results['@warenek/previous'][i].hash, results['@warenek/hayasa'][i].hash)
    engines.push(engines.shift())
  }
  console.log(JSON.stringify({ node: process.version, versions, results }, null, 2))
}

if (process.argv[2]) await session(process.argv[2])
else compare()
