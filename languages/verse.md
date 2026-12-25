# Verse syntax highlighting

Use **verse** as the language ID for Verse.

~~~verse
var Score : int = 0
set Score += 1
~~~

[Edit this example](https://hayasa.warenek.com/#lang=verse) · [Compare with Shiki](https://hayasa.warenek.com/#lang=verse&view=compare)

## Render Verse in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/verse'

const html = renderHtml({
  content: "var Score : int = 0\nset Score += 1",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use verse as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
