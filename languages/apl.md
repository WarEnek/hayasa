# APL syntax highlighting

Use **apl** as the language ID for APL.

~~~apl
points ← 3 4
distance ← (+/points*2)*0.5
⎕ ← distance
~~~

[Edit this example](https://hayasa.warenek.com/#lang=apl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=apl&view=compare)

## Render APL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/apl'

const html = renderHtml({
  content: "points ← 3 4\ndistance ← (+/points*2)*0.5\n⎕ ← distance",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use apl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
