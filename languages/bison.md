# Bison syntax highlighting

Use **bison** as the language ID for Bison.

~~~bison
%token NUMBER
%start value
%%
value: NUMBER ;
%%
~~~

[Edit this example](https://hayasa.warenek.com/#lang=bison)

## Render Bison in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/bison'

const html = renderHtml({
  content: "%token NUMBER\n%start value\n%%\nvalue: NUMBER ;\n%%",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use bison as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
