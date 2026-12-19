# Just syntax highlighting

Use **just** as the language ID for Just.

~~~just
speed := "42"

flight:
    echo "Speed {{speed}}"
~~~

[Edit this example](https://hayasa.warenek.com/#lang=just) · [Compare with Shiki](https://hayasa.warenek.com/#lang=just&view=compare)

## Render Just in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/just'

const html = renderHtml({
  content: "speed := \"42\"\n\nflight:\n    echo \"Speed {{speed}}\"",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use just as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
