import assert from 'node:assert/strict'
import { corpus, languages } from './corpus.mjs'

async function load(name) {
  if (name === 'Hayasa') {
    const { renderHtml } = await import('@warenek/hayasa/html')
    return ({ language, content }) => renderHtml({ language, content, theme: 'dark' })
  }
  if (name === 'Packet control') {
    const { tokenizeCode, visitRuns } = await import('@warenek/hayasa')
    return ({ language, content }) => {
      const packet = tokenizeCode({ content, language, theme: 'dark' })
      let line = 0
      let html = '<pre><code>'
      visitRuns(packet, content, (row, start, end, style) => {
        html += '\n'.repeat(row - line)
        line = row
        let css = 'color:' + style.color
        if (style.fontStyle & 1) css += ';font-style:italic'
        if (style.fontStyle & 2) css += ';font-weight:bold'
        if (style.fontStyle & 4) css += ';text-decoration:underline'
        const text = content.slice(start, end).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
        html += '<span style="' + css + '">' + text + '</span>'
      })
      return html + '</code></pre>'
    }
  }
  if (name === 'Prism') {
    const { default: prism } = await import('prismjs')
    const { default: loadLanguages } = await import('prismjs/components/index.js')
    loadLanguages(languages.filter(lang => !prism.languages[lang]))
    return ({ language, content }) => '<pre><code>' +
      prism.highlight(content, prism.languages[language], language) + '</code></pre>'
  }
  if (name === 'Highlight.js') {
    const { default: hljs } = await import('highlight.js/lib/core')
    for (const language of languages) {
      const key = language === 'html' ? 'xml' : language
      hljs.registerLanguage(key, (await import('highlight.js/lib/languages/' + key)).default)
    }
    return ({ language, content }) => '<pre><code>' + hljs.highlight(content, { language }).value + '</code></pre>'
  }
  const { createHighlighterCore } = await import('shiki/core')
  const engine = name === 'Shiki JS'
    ? (await import('shiki/engine/javascript')).createJavaScriptRegexEngine()
    : (await import('shiki/engine/oniguruma')).createOnigurumaEngine(import('shiki/wasm'))
  const shiki = await createHighlighterCore({
    engine,
    themes: [import('shiki/themes/github-dark.mjs')],
    langs: languages.map(lang => import('shiki/langs/' + lang + '.mjs')),
  })
  return ({ language, content }) => shiki.codeToHtml(content, {
    lang: language, theme: 'github-dark', tokenizeTimeLimit: 10000,
  })
}

const start = performance.now()
const render = await load(process.argv[2])
const first = render(corpus[0])
Buffer.byteLength(first)
const cold = performance.now() - start
const expected = corpus.map(render)
assert.equal(first, expected[0])

function pass() {
  const times = []
  for (const [index, input] of corpus.entries()) {
    const t = performance.now()
    const html = render(input)
    Buffer.byteLength(html)
    times.push(performance.now() - t)
    assert.equal(html, expected[index])
  }
  return times
}
const warmups = Number(process.env.WARMUPS ?? 4)
assert(Number.isSafeInteger(warmups) && warmups >= 0)
for (let i = 0; i < warmups; i++) pass()
const samples = Array.from({ length: 7 }, pass)

// Parse outside timed sections so validation cannot warm up the first import.
const { parseFragment } = await import('parse5')
function text(node) {
  if (node.nodeName === '#text') return node.value
  return node.childNodes.map(text).join('')
}
for (const [index, html] of expected.entries()) {
  assert.match(html, /<span[ >]/)
  assert.equal(text(parseFragment(html)), corpus[index].content, corpus[index].language)
}
if (process.argv[2] === 'Hayasa') {
  const control = await load('Packet control')
  for (const [index, input] of corpus.entries()) assert.equal(control(input), expected[index])
}
console.log(JSON.stringify({ cold, samples, bytes: expected.map(html => Buffer.byteLength(html)) }))
