# NASM syntax highlighting

Use **nasm** as the language ID for NASM.

~~~nasm
section .text
global answer
answer:
  mov eax, 42
  ret
~~~

[Edit this example](https://hayasa.warenek.com/#lang=nasm)

## Render NASM in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/nasm'

const html = renderHtml({
  content: "section .text\nglobal answer\nanswer:\n  mov eax, 42\n  ret",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use nasm as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
