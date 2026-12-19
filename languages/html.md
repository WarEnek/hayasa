# HTML syntax highlighting

Use **html** as the language ID for HTML.

~~~html
<main>
  <h1>Hayasa</h1>
  <p>Ready for takeoff?</p>
  <button type="button">Glide</button>
</main>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=html) · [Compare with Shiki](https://hayasa.warenek.com/#lang=html&view=compare)

## Render HTML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/html'

const html = renderHtml({
  content: "<main>\n  <h1>Hayasa</h1>\n  <p>Ready for takeoff?</p>\n  <button type=\"button\">Glide</button>\n</main>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use html as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
