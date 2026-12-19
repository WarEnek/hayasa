# Jison syntax highlighting

Use **jison** as the language ID for Jison.

~~~jison
%lex
%%
[0-9]+ return 'NUMBER';
/lex
%%
speed: NUMBER { return Number($1); };
~~~

[Edit this example](https://hayasa.warenek.com/#lang=jison) · [Compare with Shiki](https://hayasa.warenek.com/#lang=jison&view=compare)

## Render Jison in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/jison'

const html = renderHtml({
  content: "%lex\n%%\n[0-9]+ return 'NUMBER';\n/lex\n%%\nspeed: NUMBER { return Number($1); };",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use jison as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
