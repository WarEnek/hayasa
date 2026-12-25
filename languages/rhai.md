# Rhai syntax highlighting

Use **rhai** as the language ID for Rhai.

~~~rhai
fn square(n) { n * n }
let result = square(7);
~~~

[Edit this example](https://hayasa.warenek.com/#lang=rhai) · [Compare with Shiki](https://hayasa.warenek.com/#lang=rhai&view=compare)

## Render Rhai in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/rhai'

const html = renderHtml({
  content: "fn square(n) { n * n }\nlet result = square(7);",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use rhai as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
