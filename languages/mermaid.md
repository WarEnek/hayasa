# Mermaid syntax highlighting

Use **mermaid** as the language ID for Mermaid. Supported aliases include mmd.

~~~mermaid
flowchart LR
    Launch --> Glide
    Glide --> Land
~~~

[Edit this example](https://hayasa.warenek.com/#lang=mermaid) · [Compare with Shiki](https://hayasa.warenek.com/#lang=mermaid&view=compare)

## Render Mermaid in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/mermaid'

const html = renderHtml({
  content: "flowchart LR\n    Launch --> Glide\n    Glide --> Land",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use mmd as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
