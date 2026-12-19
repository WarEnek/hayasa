# Hjson syntax highlighting

Use **hjson** as the language ID for Hjson.

~~~hjson
{
  # Flight settings
  speed: 42
  name: Glide
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=hjson) · [Compare with Shiki](https://hayasa.warenek.com/#lang=hjson&view=compare)

## Render Hjson in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/hjson'

const html = renderHtml({
  content: "{\n  # Flight settings\n  speed: 42\n  name: Glide\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use hjson as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
