# ABAP syntax highlighting

Use **abap** as the language ID for ABAP.

~~~abap
DATA distance TYPE i VALUE 42.
WRITE: / 'Distance', distance.
~~~

[Edit this example](https://hayasa.warenek.com/#lang=abap) · [Compare with Shiki](https://hayasa.warenek.com/#lang=abap&view=compare)

## Render ABAP in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/abap'

const html = renderHtml({
  content: "DATA distance TYPE i VALUE 42.\nWRITE: / 'Distance', distance.",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use abap as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
