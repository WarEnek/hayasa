# TSV syntax highlighting

Use **tsv** as the language ID for TSV.

~~~tsv
name	speed
Hazel	42
Pip	21
~~~

[Edit this example](https://hayasa.warenek.com/#lang=tsv) · [Compare with Shiki](https://hayasa.warenek.com/#lang=tsv&view=compare)

## Render TSV in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/tsv'

const html = renderHtml({
  content: "name\tspeed\nHazel\t42\nPip\t21",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use tsv as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
