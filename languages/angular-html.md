# Angular HTML syntax highlighting

Use **angular-html** as the language ID for Angular HTML.

~~~angular-html
@for (flight of flights; track flight.id) {
  <li>{{ flight.name }}</li>
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=angular-html) · [Compare with Shiki](https://hayasa.warenek.com/#lang=angular-html&view=compare)

## Render Angular HTML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/angular-html'

const html = renderHtml({
  content: "@for (flight of flights; track flight.id) {\n  <li>{{ flight.name }}</li>\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use angular-html as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
