# jq syntax highlighting

Use **jq** as the language ID for jq.

~~~jq
.items[] | select(.active) | {name, score}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=jq) · [Compare with Shiki](https://hayasa.warenek.com/#lang=jq&view=compare)

## Render jq in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/jq'

const html = renderHtml({
  content: ".items[] | select(.active) | {name, score}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use jq as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
