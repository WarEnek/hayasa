# Modula-2 syntax highlighting

Use **modula2** as the language ID for Modula-2. Supported aliases include modula-2.

~~~modula2
MODULE Hello;
FROM InOut IMPORT WriteString;
BEGIN WriteString("Hello") END Hello.
~~~

[Edit this example](https://hayasa.warenek.com/#lang=modula2)

## Render Modula-2 in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/modula2'

const html = renderHtml({
  content: "MODULE Hello;\nFROM InOut IMPORT WriteString;\nBEGIN WriteString(\"Hello\") END Hello.",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use modula-2 as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
