# Polar syntax highlighting

Use **polar** as the language ID for Polar.

~~~polar
allow(user, "read", flight) if
  flight.pilot = user;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=polar) · [Compare with Shiki](https://hayasa.warenek.com/#lang=polar&view=compare)

## Render Polar in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/polar'

const html = renderHtml({
  content: "allow(user, \"read\", flight) if\n  flight.pilot = user;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use polar as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
