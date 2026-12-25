# Squirrel syntax highlighting

Use **squirrel** as the language ID for Squirrel.

~~~squirrel
local items = [1, 2, 3];
foreach (n in items) { print(n); }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=squirrel)

## Render Squirrel in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/squirrel'

const html = renderHtml({
  content: "local items = [1, 2, 3];\nforeach (n in items) { print(n); }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use squirrel as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
