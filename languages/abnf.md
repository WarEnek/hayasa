# ABNF syntax highlighting

Use **abnf** as the language ID for ABNF.

~~~abnf
port = 1*5DIGIT
name = ALPHA *(ALPHA / DIGIT)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=abnf) · [Compare with Shiki](https://hayasa.warenek.com/#lang=abnf&view=compare)

## Render ABNF in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/abnf'

const html = renderHtml({
  content: "port = 1*5DIGIT\nname = ALPHA *(ALPHA / DIGIT)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use abnf as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
