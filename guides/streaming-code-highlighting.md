# Streaming code highlighting

Keep the last partial line visible while a worker highlights the completed prefix of a streaming answer.

~~~sh
npm install @warenek/hayasa
~~~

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
          if (index) fragment.append('\n')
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
block.update('const a = 1\nconst b = "he', true)
block.update('const a = 1\nconst b = "hello"', false)
~~~

Read the [Ardor replay results](https://hayasa.warenek.com/ardor-chat.md) for measurements of the chat integration.

[API and workers](https://hayasa.warenek.com/api.md) · [Language catalog](https://hayasa.warenek.com/languages.md)
