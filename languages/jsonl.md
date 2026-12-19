# JSON Lines syntax highlighting

Use **jsonl** as the language ID for JSON Lines.

~~~jsonl
{"flight":1,"speed":42}
{"flight":2,"speed":21}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=jsonl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=jsonl&view=compare)

## Render JSON Lines in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/jsonl'

const html = renderHtml({
  content: "{\"flight\":1,\"speed\":42}\n{\"flight\":2,\"speed\":21}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use jsonl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
