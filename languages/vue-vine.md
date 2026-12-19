# Vue Vine syntax highlighting

Use **vue-vine** as the language ID for Vue Vine.

~~~vue-vine
function Flight(props: { speed: number }) {
  return vine`<b>{{ props.speed }}</b>`
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=vue-vine) · [Compare with Shiki](https://hayasa.warenek.com/#lang=vue-vine&view=compare)

## Render Vue Vine in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/vue-vine'

const html = renderHtml({
  content: "function Flight(props: { speed: number }) {\n  return vine`<b>{{ props.speed }}</b>`\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use vue-vine as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
