# XML syntax highlighting

Use **xml** as the language ID for XML.

~~~xml
<flight speed="42">
  <name>Hayasa</name>
</flight>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=xml) · [Compare with Shiki](https://hayasa.warenek.com/#lang=xml&view=compare)

## Render XML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/xml'

const html = renderHtml({
  content: "<flight speed=\"42\">\n  <name>Hayasa</name>\n</flight>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use xml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
