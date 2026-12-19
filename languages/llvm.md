# LLVM IR syntax highlighting

Use **llvm** as the language ID for LLVM IR.

~~~llvm
define i32 @distance(i32 %s, i32 %t) {
  %d = mul i32 %s, %t
  ret i32 %d
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=llvm) · [Compare with Shiki](https://hayasa.warenek.com/#lang=llvm&view=compare)

## Render LLVM IR in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/llvm'

const html = renderHtml({
  content: "define i32 @distance(i32 %s, i32 %t) {\n  %d = mul i32 %s, %t\n  ret i32 %d\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use llvm as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
