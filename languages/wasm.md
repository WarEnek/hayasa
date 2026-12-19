# WebAssembly syntax highlighting

Use **wasm** as the language ID for WebAssembly.

~~~wasm
(module
  (func (export "speed") (result i32)
    i32.const 42))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=wasm) · [Compare with Shiki](https://hayasa.warenek.com/#lang=wasm&view=compare)

## Render WebAssembly in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/wasm'

const html = renderHtml({
  content: "(module\n  (func (export \"speed\") (result i32)\n    i32.const 42))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use wasm as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
