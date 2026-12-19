# Bicep syntax highlighting

Use **bicep** as the language ID for Bicep.

~~~bicep
param location string = resourceGroup().location
output region string = location
~~~

[Edit this example](https://hayasa.warenek.com/#lang=bicep) · [Compare with Shiki](https://hayasa.warenek.com/#lang=bicep&view=compare)

## Render Bicep in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/bicep'

const html = renderHtml({
  content: "param location string = resourceGroup().location\noutput region string = location",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use bicep as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
