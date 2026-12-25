# Oberon syntax highlighting

Use **oberon** as the language ID for Oberon.

~~~oberon
MODULE Counter;
VAR n: INTEGER;
BEGIN n := 0 END Counter.
~~~

[Edit this example](https://hayasa.warenek.com/#lang=oberon)

## Render Oberon in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/oberon'

const html = renderHtml({
  content: "MODULE Counter;\nVAR n: INTEGER;\nBEGIN n := 0 END Counter.",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use oberon as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
