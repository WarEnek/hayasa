# Brainfuck syntax highlighting

Use **brainfuck** as the language ID for Brainfuck. Supported aliases include bf.

~~~brainfuck
+++++[>+++++++++++++<-]>.
~~~

[Edit this example](https://hayasa.warenek.com/#lang=brainfuck)

## Render Brainfuck in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/brainfuck'

const html = renderHtml({
  content: "+++++[>+++++++++++++<-]>.",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use bf as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
