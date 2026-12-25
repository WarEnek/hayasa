# MoonScript syntax highlighting

Use **moonscript** as the language ID for MoonScript.

~~~moonscript
double = (x) -> x * 2
print double 5 unless paused
~~~

[Edit this example](https://hayasa.warenek.com/#lang=moonscript)

## Render MoonScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/moonscript'

const html = renderHtml({
  content: "double = (x) -> x * 2\nprint double 5 unless paused",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use moonscript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
