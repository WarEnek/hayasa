# Vue HTML syntax highlighting

Use **vue-html** as the language ID for Vue HTML.

~~~vue-html
<ul>
  <li v-for="f in flights" :key="f.id">
    {{ f.name }}
  </li>
</ul>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=vue-html) · [Compare with Shiki](https://hayasa.warenek.com/#lang=vue-html&view=compare)

## Render Vue HTML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/vue-html'

const html = renderHtml({
  content: "<ul>\n  <li v-for=\"f in flights\" :key=\"f.id\">\n    {{ f.name }}\n  </li>\n</ul>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use vue-html as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
