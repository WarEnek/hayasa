# Pug syntax highlighting

Use **pug** as the language ID for Pug. Supported aliases include jade.

~~~pug
ul.flights
  each flight in flights
    li= flight.name
~~~

[Edit this example](https://hayasa.warenek.com/#lang=pug) · [Compare with Shiki](https://hayasa.warenek.com/#lang=pug&view=compare)

## Render Pug in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/pug'

const html = renderHtml({
  content: "ul.flights\n  each flight in flights\n    li= flight.name",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use jade as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
