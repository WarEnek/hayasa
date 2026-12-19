# Jsonnet syntax highlighting

Use **jsonnet** as the language ID for Jsonnet.

~~~jsonnet
local speed = 42;
{ speed: speed, distance: speed * 2 }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=jsonnet) · [Compare with Shiki](https://hayasa.warenek.com/#lang=jsonnet&view=compare)

## Render Jsonnet in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/jsonnet'

const html = renderHtml({
  content: "local speed = 42;\n{ speed: speed, distance: speed * 2 }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use jsonnet as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
