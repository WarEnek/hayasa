# Datalog syntax highlighting

Use **datalog** as the language ID for Datalog.

~~~datalog
edge(a, b).
path(X, Y) :- edge(X, Y).
~~~

[Edit this example](https://hayasa.warenek.com/#lang=datalog)

## Render Datalog in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/datalog'

const html = renderHtml({
  content: "edge(a, b).\npath(X, Y) :- edge(X, Y).",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use datalog as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
