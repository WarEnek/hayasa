# ARM Assembly syntax highlighting

Use **armasm** as the language ID for ARM Assembly. Supported aliases include arm-asm.

~~~armasm
LDR r0, [r1]
ADD r0, r0, #1
STR r0, [r1]
~~~

[Edit this example](https://hayasa.warenek.com/#lang=armasm)

## Render ARM Assembly in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/armasm'

const html = renderHtml({
  content: "LDR r0, [r1]\nADD r0, r0, #1\nSTR r0, [r1]",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use arm-asm as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
