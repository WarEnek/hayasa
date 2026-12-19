# Glimmer TS syntax highlighting

Use **glimmer-ts** as the language ID for Glimmer TS. Supported aliases include gts.

~~~glimmer-ts
import Component from '@glimmer/component';
export default class Flight extends Component {
  speed: number = 42;
  <template>{{this.speed}}</template>
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=glimmer-ts) · [Compare with Shiki](https://hayasa.warenek.com/#lang=glimmer-ts&view=compare)

## Render Glimmer TS in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/glimmer-ts'

const html = renderHtml({
  content: "import Component from '@glimmer/component';\nexport default class Flight extends Component {\n  speed: number = 42;\n  <template>{{this.speed}}</template>\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gts as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
