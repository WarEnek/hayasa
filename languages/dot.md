# Graphviz DOT syntax highlighting

Use **dot** as the language ID for Graphviz DOT. Supported aliases include graphviz.

~~~dot
digraph Build {
  rankdir=LR;
  test -> package -> deploy;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=dot)

## Render Graphviz DOT in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/dot'

const html = renderHtml({
  content: "digraph Build {\n  rankdir=LR;\n  test -> package -> deploy;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use graphviz as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
