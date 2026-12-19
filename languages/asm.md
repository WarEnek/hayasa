# Assembly syntax highlighting

Use **asm** as the language ID for Assembly.

~~~asm
section .text
global distance
distance:
    mov eax, 42
    ret
~~~

[Edit this example](https://hayasa.warenek.com/#lang=asm) · [Compare with Shiki](https://hayasa.warenek.com/#lang=asm&view=compare)

## Render Assembly in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/asm'

const html = renderHtml({
  content: "section .text\nglobal distance\ndistance:\n    mov eax, 42\n    ret",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use asm as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
