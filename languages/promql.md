# PromQL syntax highlighting

Use **promql** as the language ID for PromQL.

~~~promql
sum by (job) (rate(http_requests_total{status="200"}[5m]))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=promql)

## Render PromQL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/promql'

const html = renderHtml({
  content: "sum by (job) (rate(http_requests_total{status=\"200\"}[5m]))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use promql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
