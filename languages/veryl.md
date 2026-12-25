# Veryl syntax highlighting

Use **veryl** as the language ID for Veryl.

~~~veryl
module Counter (clk: input clock, rst: input reset) {
    var n: logic<8>;
    always_ff { if_reset { n = 0; } else { n += 1; } }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=veryl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=veryl&view=compare)

## Render Veryl in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/veryl'

const html = renderHtml({
  content: "module Counter (clk: input clock, rst: input reset) {\n    var n: logic<8>;\n    always_ff { if_reset { n = 0; } else { n += 1; } }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use veryl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
