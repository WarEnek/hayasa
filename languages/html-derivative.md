# HTML (Derivative) syntax highlighting

Use **html-derivative** as the language ID for HTML (Derivative).

~~~html-derivative
<section class="flight">
  <strong>Ready to glide</strong>
</section>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=html-derivative) · [Compare with Shiki](https://hayasa.warenek.com/#lang=html-derivative&view=compare)

## Render HTML (Derivative) in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/html-derivative'

const html = renderHtml({
  content: "<section class=\"flight\">\n  <strong>Ready to glide</strong>\n</section>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use html-derivative as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
