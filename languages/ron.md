# RON syntax highlighting

Use **ron** as the language ID for RON.

~~~ron
Flight(
    name: "Glide",
    speed: 42,
)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ron) · [Compare with Shiki](https://hayasa.warenek.com/#lang=ron&view=compare)

## Render RON in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ron'

const html = renderHtml({
  content: "Flight(\n    name: \"Glide\",\n    speed: 42,\n)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ron as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
