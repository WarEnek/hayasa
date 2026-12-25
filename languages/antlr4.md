# ANTLR4 syntax highlighting

Use **antlr4** as the language ID for ANTLR4. Supported aliases include g4.

~~~antlr4
grammar Counter;
count : DIGIT+ EOF ;
DIGIT : [0-9] ;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=antlr4)

## Render ANTLR4 in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/antlr4'

const html = renderHtml({
  content: "grammar Counter;\ncount : DIGIT+ EOF ;\nDIGIT : [0-9] ;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use g4 as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
