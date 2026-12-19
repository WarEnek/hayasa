# RegExp syntax highlighting

Use **regexp** as the language ID for RegExp. Supported aliases include regex.

~~~regexp
^(?<flight>[A-Z]{2})-(?<number>\d{2,4})$
~~~

[Edit this example](https://hayasa.warenek.com/#lang=regexp) · [Compare with Shiki](https://hayasa.warenek.com/#lang=regexp&view=compare)

## Render RegExp in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/regexp'

const html = renderHtml({
  content: "^(?<flight>[A-Z]{2})-(?<number>\\d{2,4})$",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use regex as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
