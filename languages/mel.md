# MEL syntax highlighting

Use **mel** as the language ID for MEL.

~~~mel
global proc greet(string $name) {
  print($name);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=mel)

## Render MEL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/mel'

const html = renderHtml({
  content: "global proc greet(string $name) {\n  print($name);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use mel as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
