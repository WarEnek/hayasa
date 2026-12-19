# Log file syntax highlighting

Use **log** as the language ID for Log file.

~~~log
2025-03-01 12:00:00 INFO Launch ready
2025-03-01 12:00:01 WARN Wind speed 42
~~~

[Edit this example](https://hayasa.warenek.com/#lang=log) · [Compare with Shiki](https://hayasa.warenek.com/#lang=log&view=compare)

## Render Log file in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/log'

const html = renderHtml({
  content: "2025-03-01 12:00:00 INFO Launch ready\n2025-03-01 12:00:01 WARN Wind speed 42",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use log as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
