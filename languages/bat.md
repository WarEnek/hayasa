# Batch File syntax highlighting

Use **bat** as the language ID for Batch File. Supported aliases include batch.

~~~bat
@echo off
set SPEED=42
echo Speed %SPEED%
~~~

[Edit this example](https://hayasa.warenek.com/#lang=bat) · [Compare with Shiki](https://hayasa.warenek.com/#lang=bat&view=compare)

## Render Batch File in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/bat'

const html = renderHtml({
  content: "@echo off\nset SPEED=42\necho Speed %SPEED%",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use batch as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
