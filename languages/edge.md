# Edge syntax highlighting

Use **edge** as the language ID for Edge.

~~~edge
@each(flight in flights)
  <p>{{ flight.name }}</p>
@end
~~~

[Edit this example](https://hayasa.warenek.com/#lang=edge) · [Compare with Shiki](https://hayasa.warenek.com/#lang=edge&view=compare)

## Render Edge in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/edge'

const html = renderHtml({
  content: "@each(flight in flights)\n  <p>{{ flight.name }}</p>\n@end",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use edge as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
