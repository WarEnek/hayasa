# Migrating from Shiki

Replace a Shiki HTML call, test grammar differences and choose a Hayasa import for your application.

~~~sh
npm install @warenek/hayasa
~~~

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

[API and workers](https://hayasa.warenek.com/api.md) · [Language catalog](https://hayasa.warenek.com/languages.md)
