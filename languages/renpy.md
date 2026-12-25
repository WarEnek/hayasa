# Ren'Py syntax highlighting

Use **renpy** as the language ID for Ren'Py. Supported aliases include rpy.

~~~renpy
label start:
    scene bg garden
    "Welcome back!"
    return
~~~

[Edit this example](https://hayasa.warenek.com/#lang=renpy)

## Render Ren'Py in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/renpy'

const html = renderHtml({
  content: "label start:\n    scene bg garden\n    \"Welcome back!\"\n    return",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use rpy as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
