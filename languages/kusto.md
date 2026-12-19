# Kusto syntax highlighting

Use **kusto** as the language ID for Kusto. Supported aliases include kql.

~~~kusto
Flights
| where Speed > 42
| summarize avg(Distance) by Pilot
~~~

[Edit this example](https://hayasa.warenek.com/#lang=kusto) · [Compare with Shiki](https://hayasa.warenek.com/#lang=kusto&view=compare)

## Render Kusto in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/kusto'

const html = renderHtml({
  content: "Flights\n| where Speed > 42\n| summarize avg(Distance) by Pilot",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use kql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
