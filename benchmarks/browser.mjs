import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { readFileSync } from 'node:fs'
import { minify } from 'terser'
import { build } from 'esbuild'
import { gzipSync } from 'node:zlib'
import { corpus as main, languages } from './corpus.mjs'
import { corpus as validation } from './holdout.mjs'

// Point each argument at a separate installation prefix. The tools prefix
// contains playwright-core and Prism. No browser tools ship with Hayasa.
const [previous, candidate, tools] = process.argv.slice(2).map(path => resolve(path))
const require = createRequire(resolve(tools, 'package.json'))
const { chromium } = require('playwright-core')
const engines = []
for (const [dir, limited] of [[previous], [candidate], [candidate, true], [tools]]) {
  const prism = dir === tools
  const pkg = prism ? 'prismjs' : '@warenek/hayasa'
  const version = JSON.parse(readFileSync(resolve(dir, 'node_modules', pkg, 'package.json'))).version
  let contents = prism ? `
    import Prism from 'prismjs'
    import 'prismjs/components/prism-typescript.js'
    import 'prismjs/components/prism-python.js'
    import 'prismjs/components/prism-sql.js'
    import 'prismjs/components/prism-rust.js'
    import 'prismjs/components/prism-json.js'
    export function render({language, content}) {
      return '<pre><code>' + Prism.highlight(content, Prism.languages[language], language) + '</code></pre>'
    }` : "export { renderHtml as render } from '@warenek/hayasa/html'"
  if (limited) {
    const imports = languages.map(id => "import { renderHtml as " + id + " } from '@warenek/hayasa/languages/" + id + "'")
    contents = imports.join('\n') + '\nconst renderers = {' + languages.join(',') +
      '}\nexport function render(input) { return renderers[input.language](input) }'
  }
  const bundle = await build({
    stdin: { contents, resolveDir: dir }, bundle: true, platform: 'browser', target: 'es2022',
    minify: true, write: false, format: 'iife', globalName: 'highlighter',
  })
  engines.push({ name: pkg + '@' + version + (limited ? ' (8 languages)' : ''), code: bundle.outputFiles[0].text })
}
// Measure the complete standalone script, including its global wrapper.
// Also run Prism through the same extra compression passes.
const standalone = JSON.parse(readFileSync(resolve(candidate, 'node_modules/@warenek/hayasa/package.json')))
assert.equal(readFileSync(resolve(candidate, 'node_modules/@warenek/hayasa/dist/eight.js'), 'utf8'),
  readFileSync(new URL('../dist/eight.js', import.meta.url), 'utf8'), 'Build and candidate archive differ')
const prism = engines.at(-1)
const compressed = await minify(prism.code, { ecma: 2022, compress: { passes: 5 } })
engines.push({ name: 'Prism + Terser', code: compressed.code })
engines.push({
  name: '@warenek/hayasa@' + standalone.version + ' (standalone)',
  code: readFileSync(new URL('../artifacts/hayasa-eight.global.js', import.meta.url), 'utf8'),
})
const browser = await chromium.launch({ channel: 'chrome' })
const gzipBytes = Object.fromEntries(engines.map(e => [e.name, gzipSync(e.code).length]))
const output = { chrome: browser.version(), gzipBytes, results: {} }
try {
  for (const [name, corpus] of Object.entries({ main, validation })) {
    const runs = Object.fromEntries(engines.map(e => [e.name, []]))
    output.results[name] = runs
    for (let round = 0; round < 12; round++) {
      let previousOutput
      for (const engine of engines) {
        const page = await browser.newPage()
        try {
          const sample = await page.evaluate(({ code, inputs }) => {
            window.Prism = { manual: true }
            const script = document.createElement('script')
            script.textContent = code
            const encoder = new TextEncoder()
            const start = performance.now()
            document.head.append(script)
            const setup = performance.now() - start
            const render = window.Hayasa?.renderHtml ?? window.highlighter.render
            const times = []
            let first
            let expected
            for (let i = 0; i < 12; i++) {
              const t = performance.now()
              const results = []
              for (const input of inputs) {
                const html = render(input)
                encoder.encode(html)
                if (!results.length && !i) first = performance.now() - start
                results.push(html)
              }
              times.push(performance.now() - t)
              if (!i) expected = results
              else if (expected.some((html, j) => html !== results[j])) throw Error('Unstable output')
            }
            const template = document.createElement('template')
            for (const [i, html] of expected.entries()) {
              template.innerHTML = html
              if (!template.content.querySelector('span') || template.content.textContent !== inputs[i].content) {
                throw Error('Invalid highlight for ' + inputs[i].language)
              }
            }
            return { setup, first, times, expected }
          }, { code: engine.code, inputs: corpus.map(({ language, content }) => ({ language, content, theme: 'dark' })) })
          const { expected, ...timing } = sample
          if (engine.name.startsWith('@warenek/')) {
            if (previousOutput) assert.deepEqual(expected, previousOutput)
            previousOutput = expected
          }
          runs[engine.name].push(timing)
        } finally {
          await page.close()
        }
      }
      engines.push(engines.shift())
    }
  }
} finally {
  await browser.close()
}
console.log(JSON.stringify(output, null, 2))
