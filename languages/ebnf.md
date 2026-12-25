# Extended Backus–Naur Form syntax highlighting

Use **ebnf** as the language ID for Extended Backus–Naur Form.

~~~ebnf
number = digit, { digit } ;
digit = "0" | "1" ;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ebnf)

## Render Extended Backus–Naur Form in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ebnf'

const html = renderHtml({
  content: "number = digit, { digit } ;\ndigit = \"0\" | \"1\" ;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ebnf as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
