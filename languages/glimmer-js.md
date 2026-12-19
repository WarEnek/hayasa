# Glimmer JS syntax highlighting

Use **glimmer-js** as the language ID for Glimmer JS. Supported aliases include gjs.

~~~glimmer-js
import Component from '@glimmer/component';
export default class Flight extends Component {
  <template><b>{{@speed}}</b></template>
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=glimmer-js) · [Compare with Shiki](https://hayasa.warenek.com/#lang=glimmer-js&view=compare)

## Render Glimmer JS in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/glimmer-js'

const html = renderHtml({
  content: "import Component from '@glimmer/component';\nexport default class Flight extends Component {\n  <template><b>{{@speed}}</b></template>\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use gjs as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
