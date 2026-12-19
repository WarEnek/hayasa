# Marko syntax highlighting

Use **marko** as the language ID for Marko.

~~~marko
<ul>
  <for|flight| of=input.flights>
    <li>${flight.name}</li>
  </for>
</ul>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=marko) · [Compare with Shiki](https://hayasa.warenek.com/#lang=marko&view=compare)

## Render Marko in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/marko'

const html = renderHtml({
  content: "<ul>\n  <for|flight| of=input.flights>\n    <li>${flight.name}</li>\n  </for>\n</ul>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use marko as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
