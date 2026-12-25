# DataWeave syntax highlighting

Use **dataweave** as the language ID for DataWeave.

~~~dataweave
%dw 2.0
output application/json
---
payload map ((item) -> item.name)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=dataweave)

## Render DataWeave in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/dataweave'

const html = renderHtml({
  content: "%dw 2.0\noutput application/json\n---\npayload map ((item) -> item.name)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use dataweave as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
