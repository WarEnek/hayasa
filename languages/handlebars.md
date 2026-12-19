# Handlebars syntax highlighting

Use **handlebars** as the language ID for Handlebars. Supported aliases include hbs.

~~~handlebars
{{#each flights}}
  <li>{{name}} — {{speed}}</li>
{{/each}}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=handlebars) · [Compare with Shiki](https://hayasa.warenek.com/#lang=handlebars&view=compare)

## Render Handlebars in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/handlebars'

const html = renderHtml({
  content: "{{#each flights}}\n  <li>{{name}} — {{speed}}</li>\n{{/each}}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use hbs as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
