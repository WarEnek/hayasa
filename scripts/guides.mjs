import { shikiLanguages } from '../benchmarks/compare/catalogs.mjs';
import { codeLanguage } from '../dist/language-catalog.js';

export const guides = {
  'integrations/react': [
    'React',
    'Render a highlighted code block in a React component and avoid repeating work on unrelated updates.',
    `
Save this component as **CodeBlock.jsx**. It accepts a string of TypeScript and memoizes the highlighted output.

~~~jsx
import { useMemo } from 'react'
import { renderHtml } from '@warenek/hayasa/languages/typescript'

export function CodeBlock({ source }) {
  const html = useMemo(() => renderHtml({
    content: source, theme: 'dark'
  }), [source])
  return <div style={{background: '#181927'}}
    dangerouslySetInnerHTML={{ __html: html }} />
}
~~~

## Use the component

~~~jsx
<CodeBlock source="const speed: number = 42" />
~~~

Pass only the HTML returned by Hayasa to React. The block already contains a pre and code element. For live user input, move tokenization to a worker and cancel stale updates on unmount.
`,
  ],
  'integrations/nextjs': [
    'Next.js',
    'Highlight code in a Next.js App Router server component without shipping a client highlighter.',
    `
Create **app/example/page.tsx**. Keep this component on the server so only the rendered markup reaches the browser.

~~~tsx
import { renderHtml } from '@warenek/hayasa/languages/tsx'

export default function Page() {
  const html = renderHtml({
    content: 'const View = () => <p>Ready</p>',
    theme: 'dark'
  })
  return <article style={{background: '#181927'}}
    dangerouslySetInnerHTML={{ __html: html }} />
}
~~~

## Verify the result

Visit /example and inspect the page source. The pre element should contain colored spans and escaped JSX. A client component is only needed for interactions like editing or changing the code after hydration.
`,
  ],
  'integrations/vue': [
    'Vue',
    'Bind a computed highlight to a Vue 3 component with the Composition API.',
    `
Create **FlightCode.vue**. The computed value changes when the source prop changes.

~~~vue
<script setup>
import { computed } from 'vue'
import { renderHtml } from '@warenek/hayasa/languages/javascript'

const props = defineProps({ source: String })
const html = computed(() => renderHtml({
  content: props.source ?? '', theme: 'dark'
}))
</script>

<template>
  <div style="background:#181927" v-html="html"></div>
</template>
~~~

## Verify reactivity

Mount the component with a short snippet. Change the source prop and check that the rendered text changes too. Bind only the escaped renderer output to v-html.

~~~vue
<FlightCode source="const speed = 42" />
~~~
`,
  ],
  'integrations/vite': [
    'Vite',
    'Render an HTML example in a vanilla Vite app with a language-specific import.',
    `
In **index.html**, provide an empty container and load the entry module.

~~~html
<div id="sample" style="background:#181927"></div>
<script type="module" src="/src/main.js"></script>
~~~

## Render from the entry module

In **src/main.js**, use the SQL entry point. The full catalog stays out of this import.

~~~js
import { renderHtml } from '@warenek/hayasa/languages/sql'

document.querySelector('#sample').innerHTML = renderHtml({
  content: 'SELECT speed FROM flights LIMIT 5',
  theme: 'dark'
})
~~~

Run your Vite dev server. Check the rendered SQL and use the worker session in the API guide before extending this into a user-editable playground.
`,
  ],
  'integrations/astro': [
    'Astro',
    'Render highlighted code in Astro frontmatter at build time without client-side hydration.',
    `
Create **src/components/Python.astro**. The template receives only the escaped markup generated in frontmatter.

~~~astro
---
import { renderHtml } from '@warenek/hayasa/languages/python'
const { source } = Astro.props
const html = renderHtml({ content: source, theme: 'dark' })
---
<div style="background:#181927" set:html={html} />
~~~

## Use it on a page

~~~astro
---
import Python from '../components/Python.astro'
---
<Python source="print(6 * 7)" />
~~~

Inspect the generated HTML in a static build. The code and inline colors are already present with JavaScript disabled.
`,
  ],
  'integrations/markdown': [
    'Markdown',
    'Highlight fenced code blocks in Marked and resolve language aliases from the fence info string.',
    `
Install Marked alongside Hayasa. This example uses the Marked 18 renderer interface.

~~~sh
npm install marked@18
~~~

## Register a code renderer

~~~js
import { Marked } from 'marked'
import { codeLanguage } from '@warenek/hayasa/catalog'
import { renderHtml } from '@warenek/hayasa/html'

const md = new Marked({
  renderer: {
    code({ text, lang }) {
      const language = codeLanguage(lang?.split(/\\s+/)[0] || '') || 'text'
      return renderHtml({ content: text, language, theme: 'dark' })
    }
  }
})
console.log(md.parse('~~~ts\\nconst speed: number = 42\\n~~~'))
~~~

The ts fence resolves to typescript. Unknown languages use plain text. Hayasa escapes the code block only. Sanitize the complete rendered document before inserting untrusted Markdown into a page.
`,
  ],
  'guides/streaming-code-highlighting': [
    'Streaming code highlighting',
    'Keep the last partial line visible while a worker highlights the completed prefix of a streaming answer.',
    `
In a Vite app, create a scheduler and give each open code fence its own key. Call update with the full accumulated string on each chunk. Set open to false once the fence closes.

~~~js
import { createStreamScheduler, streamingSource } from '@warenek/hayasa/stream'
import Worker from '@warenek/hayasa/stream-worker?worker'

const scheduler = createStreamScheduler(() => new Worker())
export function mountBlock(pre) {
  const key = Symbol()
  let cancel
  return {
    update(text, open) {
      cancel?.()
      pre.textContent = text
      const language = 'typescript'
      const content = open ? streamingSource(text, language) : text
      if (!content) return
      cancel = scheduler.request(key, { content, language, theme: 'dark' }, rows => {
        const fragment = document.createDocumentFragment()
        rows.forEach((row, index) => {
          if (index) fragment.append('\\n')
          for (const token of row) {
            const span = document.createElement('span')
            span.textContent = token.content
            span.style.color = token.color
            fragment.append(span)
          }
        })
        if (fragment.textContent === content) {
          pre.replaceChildren(fragment, text.slice(content.length))
        }
      })
    },
    dispose() { cancel?.() }
  }
}
~~~

## Verify the last chunk

Use a dark pre element and test a split in the middle of a string. The closing update should preserve every character. Call dispose when removing the block. Limit untrusted input before scheduling full renders.

~~~js
const block = mountBlock(document.querySelector('pre'))
block.update('const a = 1\\nconst b = "he', true)
block.update('const a = 1\\nconst b = "hello"', false)
~~~

Read the [Ardor replay results](https://hayasa.warenek.com/ardor-chat.md) for measurements of the chat integration.
`,
  ],
  'guides/shiki-alternative': [
    'Migrating from Shiki',
    'Replace a Shiki HTML call, test grammar differences and choose a Hayasa import for your application.',
    `
## Map the HTML call

A typical Shiki call uses a language name, a TextMate theme and asynchronous initialization.

~~~js
import { codeToHtml } from 'shiki'
const html = await codeToHtml('let total = 42', {
  lang: 'js', theme: 'github-dark'
})
~~~

For a single language, import its canonical ID. Hayasa returns HTML synchronously. Set the background on your container.

~~~js
import { renderHtml } from '@warenek/hayasa/languages/javascript'
const html = renderHtml({
  content: 'let total = 42', theme: 'dark'
})
~~~

## Check the migration

- Replace selectors that assume Shiki classes, line wrappers or a themed pre background.
- Test multiline strings, JSX, malformed input and embedded code against your own fixtures. The lexical scanner can color tokens differently from TextMate.
- Use the full HTML entry for dynamic languages. Map GitHub Light and Dark to light and dark. Custom TextMate themes and transformers have no direct equivalent.
- Check textContent against the original, then compare cold start and repeated renders on the same files.

[Compare Shiki and Hayasa](https://hayasa.warenek.com/hayasa-vs-shiki.md) or [try a side-by-side example](https://hayasa.warenek.com/#lang=typescript&view=compare).
`,
  ],
};

export function addGuides(docs, base, languages, samples) {
  const links = [];
  for (const [slug, [name, description, body]] of Object.entries(guides)) {
    const title = slug.startsWith('integrations/') ? 'Syntax highlighting with ' + name : name;
    const install = '~~~sh\nnpm install @warenek/hayasa\n~~~';
    docs[slug + '.md'] =
      '# ' +
      title +
      '\n\n' +
      description +
      '\n\n' +
      install +
      '\n' +
      body.trimEnd() +
      '\n\n[API and workers](' +
      base +
      'api.md) · [Language catalog](' +
      base +
      'languages.md)';
    links.push('- [' + name + '](' + base + slug + '.md)');
  }
  const index = '\n\n## Integrations and guides\n\n' + links.join('\n');
  docs['docs.md'] += index;
  docs['llms.txt'] += index;
  docs['llms-full.txt'] +=
    '\n\n' +
    Object.keys(guides)
      .map((k) => docs[k + '.md'])
      .join('\n\n---\n\n');
  for (const { id, name, aliases } of languages) {
    const code = samples[id];
    const alias = aliases[0] || id;
    if (codeLanguage(alias) !== id) throw Error('Invalid alias ' + alias);
    const fence = '~~~';
    docs['languages/' + id + '.md'] = `# ${name} syntax highlighting

Use **${id}** as the language ID for ${name}.${aliases.length ? ' Supported aliases include ' + aliases.join(', ') + '.' : ''}

${fence}${id}
${code}
${fence}

[Edit this example](${base}#lang=${id})${shikiLanguages.has(id) ? ' · [Compare with Shiki](' + base + '#lang=' + id + '&view=compare)' : ''}

## Render ${name} in JavaScript

${fence}sh
npm install @warenek/hayasa
${fence}

${fence}js
import { renderHtml } from '@warenek/hayasa/languages/${id}'

const html = renderHtml({
  content: ${JSON.stringify(code)},
  theme: 'dark'
})
console.log(html)
${fence}

## Markdown fences

Use ${alias} as the opening fence label. For documents with mixed languages, [resolve the label dynamically](${base}integrations/markdown.md).

[All languages](${base}languages.md) · [API guide](${base}api.md)`;
  }
}
