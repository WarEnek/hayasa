# КуМир syntax highlighting

Use **kumir** as the language ID for КуМир.

~~~kumir
алг Сумма
нач
  цел x
  ввод x
  вывод x + 1
кон
~~~

[Edit this example](https://hayasa.warenek.com/#lang=kumir)

## Render КуМир in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/kumir'

const html = renderHtml({
  content: "алг Сумма\nнач\n  цел x\n  ввод x\n  вывод x + 1\nкон",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use kumir as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
