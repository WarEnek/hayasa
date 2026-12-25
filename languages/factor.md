# Factor syntax highlighting

Use **factor** as the language ID for Factor.

~~~factor
USING: kernel math ;
IN: demo
: square ( n -- n ) dup * ;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=factor)

## Render Factor in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/factor'

const html = renderHtml({
  content: "USING: kernel math ;\nIN: demo\n: square ( n -- n ) dup * ;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use factor as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
