# LiveScript syntax highlighting

Use **livescript** as the language ID for LiveScript.

~~~livescript
square = (x) -> x * x
console.log square 6 unless paused
~~~

[Edit this example](https://hayasa.warenek.com/#lang=livescript)

## Render LiveScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/livescript'

const html = renderHtml({
  content: "square = (x) -> x * x\nconsole.log square 6 unless paused",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use livescript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
