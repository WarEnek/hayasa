# Beancount syntax highlighting

Use **beancount** as the language ID for Beancount.

~~~beancount
2025-01-01 open Assets:Cash USD
2025-01-01 open Expenses:Travel USD
2025-04-01 * "Flight"
  Expenses:Travel  42 USD
  Assets:Cash
~~~

[Edit this example](https://hayasa.warenek.com/#lang=beancount) · [Compare with Shiki](https://hayasa.warenek.com/#lang=beancount&view=compare)

## Render Beancount in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/beancount'

const html = renderHtml({
  content: "2025-01-01 open Assets:Cash USD\n2025-01-01 open Expenses:Travel USD\n2025-04-01 * \"Flight\"\n  Expenses:Travel  42 USD\n  Assets:Cash",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use beancount as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
