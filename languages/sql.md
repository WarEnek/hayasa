# SQL syntax highlighting

Use **sql** as the language ID for SQL.

~~~sql
SELECT
  squirrel,
  ROUND(AVG(distance), 2) AS avg_glide
FROM flights
WHERE season = 'autumn'
GROUP BY squirrel
ORDER BY avg_glide DESC
LIMIT 5;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=sql) · [Compare with Shiki](https://hayasa.warenek.com/#lang=sql&view=compare)

## Render SQL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/sql'

const html = renderHtml({
  content: "SELECT\n  squirrel,\n  ROUND(AVG(distance), 2) AS avg_glide\nFROM flights\nWHERE season = 'autumn'\nGROUP BY squirrel\nORDER BY avg_glide DESC\nLIMIT 5;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use sql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
