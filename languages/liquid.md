# Liquid syntax highlighting

Use **liquid** as the language ID for Liquid.

~~~liquid
{% for flight in flights %}
  <p>{{ flight.name | escape }}</p>
{% endfor %}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=liquid) · [Compare with Shiki](https://hayasa.warenek.com/#lang=liquid&view=compare)

## Render Liquid in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/liquid'

const html = renderHtml({
  content: "{% for flight in flights %}\n  <p>{{ flight.name | escape }}</p>\n{% endfor %}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use liquid as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
