# INI syntax highlighting

Use **ini** as the language ID for INI. Supported aliases include properties.

~~~ini
[flight]
name = Glide
speed = 42
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ini) · [Compare with Shiki](https://hayasa.warenek.com/#lang=ini&view=compare)

## Render INI in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ini'

const html = renderHtml({
  content: "[flight]\nname = Glide\nspeed = 42",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use properties as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
