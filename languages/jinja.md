# Jinja syntax highlighting

Use **jinja** as the language ID for Jinja.

~~~jinja
{% for flight in flights %}
  <li>{{ flight.name | upper }}</li>
{% endfor %}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=jinja) · [Compare with Shiki](https://hayasa.warenek.com/#lang=jinja&view=compare)

## Render Jinja in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/jinja'

const html = renderHtml({
  content: "{% for flight in flights %}\n  <li>{{ flight.name | upper }}</li>\n{% endfor %}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use jinja as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
