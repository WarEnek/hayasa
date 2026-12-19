# SurrealQL syntax highlighting

Use **surrealql** as the language ID for SurrealQL. Supported aliases include surql.

~~~surrealql
CREATE flight:glide SET speed = 42;
SELECT * FROM flight WHERE speed > 20;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=surrealql) · [Compare with Shiki](https://hayasa.warenek.com/#lang=surrealql&view=compare)

## Render SurrealQL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/surrealql'

const html = renderHtml({
  content: "CREATE flight:glide SET speed = 42;\nSELECT * FROM flight WHERE speed > 20;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use surql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
