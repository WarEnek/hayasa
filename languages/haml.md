# Ruby Haml syntax highlighting

Use **haml** as the language ID for Ruby Haml.

~~~haml
%ul.flights
  - flights.each do |flight|
    %li= flight.name
~~~

[Edit this example](https://hayasa.warenek.com/#lang=haml) · [Compare with Shiki](https://hayasa.warenek.com/#lang=haml&view=compare)

## Render Ruby Haml in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/haml'

const html = renderHtml({
  content: "%ul.flights\n  - flights.each do |flight|\n    %li= flight.name",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use haml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
