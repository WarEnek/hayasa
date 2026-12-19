# Twig syntax highlighting

Use **twig** as the language ID for Twig.

~~~twig
{% for flight in flights %}
  <li>{{ flight.name|escape }}</li>
{% endfor %}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=twig) · [Compare with Shiki](https://hayasa.warenek.com/#lang=twig&view=compare)

## Render Twig in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/twig'

const html = renderHtml({
  content: "{% for flight in flights %}\n  <li>{{ flight.name|escape }}</li>\n{% endfor %}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use twig as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
