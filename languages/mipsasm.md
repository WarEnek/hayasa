# MIPS Assembly syntax highlighting

Use **mipsasm** as the language ID for MIPS Assembly. Supported aliases include mips.

~~~mipsasm
.text
main:
    li $t0, 6
    li $t1, 7
    mul $v0, $t0, $t1
~~~

[Edit this example](https://hayasa.warenek.com/#lang=mipsasm) · [Compare with Shiki](https://hayasa.warenek.com/#lang=mipsasm&view=compare)

## Render MIPS Assembly in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/mipsasm'

const html = renderHtml({
  content: ".text\nmain:\n    li $t0, 6\n    li $t1, 7\n    mul $v0, $t0, $t1",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use mips as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
