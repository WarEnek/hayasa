# Cadence syntax highlighting

Use **cadence** as the language ID for Cadence. Supported aliases include cdc.

~~~cadence
access(all) fun main(): Int {
    return 6 * 7
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cadence) · [Compare with Shiki](https://hayasa.warenek.com/#lang=cadence&view=compare)

## Render Cadence in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cadence'

const html = renderHtml({
  content: "access(all) fun main(): Int {\n    return 6 * 7\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cdc as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
