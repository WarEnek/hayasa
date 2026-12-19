# ERB syntax highlighting

Use **erb** as the language ID for ERB.

~~~erb
<% flights.each do |flight| %>
  <li><%= flight.name %></li>
<% end %>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=erb) · [Compare with Shiki](https://hayasa.warenek.com/#lang=erb&view=compare)

## Render ERB in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/erb'

const html = renderHtml({
  content: "<% flights.each do |flight| %>\n  <li><%= flight.name %></li>\n<% end %>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use erb as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
