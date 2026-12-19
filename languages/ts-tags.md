# TypeScript with Tags syntax highlighting

Use **ts-tags** as the language ID for TypeScript with Tags. Supported aliases include lit.

~~~ts-tags
const view = html`<b>${speed}</b>`
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ts-tags) · [Compare with Shiki](https://hayasa.warenek.com/#lang=ts-tags&view=compare)

## Render TypeScript with Tags in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ts-tags'

const html = renderHtml({
  content: "const view = html`<b>${speed}</b>`",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use lit as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
