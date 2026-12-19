# Stata syntax highlighting

Use **stata** as the language ID for Stata.

~~~stata
clear
set obs 3
generate speed = _n * 21
summarize speed
~~~

[Edit this example](https://hayasa.warenek.com/#lang=stata) · [Compare with Shiki](https://hayasa.warenek.com/#lang=stata&view=compare)

## Render Stata in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/stata'

const html = renderHtml({
  content: "clear\nset obs 3\ngenerate speed = _n * 21\nsummarize speed",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use stata as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
