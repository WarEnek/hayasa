# TOML syntax highlighting

Use **toml** as the language ID for TOML.

~~~toml
[flight]
name = "Hayasa"
speed = 42
~~~

[Edit this example](https://hayasa.warenek.com/#lang=toml) · [Compare with Shiki](https://hayasa.warenek.com/#lang=toml&view=compare)

## Render TOML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/toml'

const html = renderHtml({
  content: "[flight]\nname = \"Hayasa\"\nspeed = 42",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use toml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
