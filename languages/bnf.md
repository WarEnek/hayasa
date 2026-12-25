# Backus–Naur Form syntax highlighting

Use **bnf** as the language ID for Backus–Naur Form.

~~~bnf
<digit> ::= "0" | "1"
<number> ::= <digit> | <digit> <number>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=bnf)

## Render Backus–Naur Form in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/bnf'

const html = renderHtml({
  content: "<digit> ::= \"0\" | \"1\"\n<number> ::= <digit> | <digit> <number>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use bnf as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
