# Narrat Language syntax highlighting

Use **narrat** as the language ID for Narrat Language. Supported aliases include nar.

~~~narrat
main:
  "The wind picks up."
  talk pilot "Ready to glide?"
~~~

[Edit this example](https://hayasa.warenek.com/#lang=narrat) · [Compare with Shiki](https://hayasa.warenek.com/#lang=narrat&view=compare)

## Render Narrat Language in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/narrat'

const html = renderHtml({
  content: "main:\n  \"The wind picks up.\"\n  talk pilot \"Ready to glide?\"",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use nar as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
