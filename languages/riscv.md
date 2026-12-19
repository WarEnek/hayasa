# RISC-V syntax highlighting

Use **riscv** as the language ID for RISC-V.

~~~riscv
.text
main:
    li a0, 6
    li a1, 7
    mul a0, a0, a1
~~~

[Edit this example](https://hayasa.warenek.com/#lang=riscv) · [Compare with Shiki](https://hayasa.warenek.com/#lang=riscv&view=compare)

## Render RISC-V in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/riscv'

const html = renderHtml({
  content: ".text\nmain:\n    li a0, 6\n    li a1, 7\n    mul a0, a0, a1",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use riscv as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
