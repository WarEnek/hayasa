# WGSL syntax highlighting

Use **wgsl** as the language ID for WGSL.

~~~wgsl
@fragment
fn main() -> @location(0) vec4f {
  return vec4f(0.3, 0.5, 1.0, 1.0);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=wgsl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=wgsl&view=compare)

## Render WGSL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/wgsl'

const html = renderHtml({
  content: "@fragment\nfn main() -> @location(0) vec4f {\n  return vec4f(0.3, 0.5, 1.0, 1.0);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use wgsl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
