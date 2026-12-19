# Nim syntax highlighting

Use **nim** as the language ID for Nim.

~~~nim
proc distance(speed, time: int): int =
  speed * time
echo distance(6, 7)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=nim) · [Compare with Shiki](https://hayasa.warenek.com/#lang=nim&view=compare)

## Render Nim in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/nim'

const html = renderHtml({
  content: "proc distance(speed, time: int): int =\n  speed * time\necho distance(6, 7)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use nim as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
