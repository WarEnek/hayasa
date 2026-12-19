# WebAssembly Interface Types syntax highlighting

Use **wit** as the language ID for WebAssembly Interface Types.

~~~wit
package example:flight;
interface telemetry {
  speed: func() -> u32;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=wit) · [Compare with Shiki](https://hayasa.warenek.com/#lang=wit&view=compare)

## Render WebAssembly Interface Types in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/wit'

const html = renderHtml({
  content: "package example:flight;\ninterface telemetry {\n  speed: func() -> u32;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use wit as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
