# Wenyan syntax highlighting

Use **wenyan** as the language ID for Wenyan. Supported aliases include 文言.

~~~wenyan
吾有一數。曰四十二。名之曰「速」。
夫「速」。書之。
~~~

[Edit this example](https://hayasa.warenek.com/#lang=wenyan) · [Compare with Shiki](https://hayasa.warenek.com/#lang=wenyan&view=compare)

## Render Wenyan in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/wenyan'

const html = renderHtml({
  content: "吾有一數。曰四十二。名之曰「速」。\n夫「速」。書之。",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use 文言 as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
