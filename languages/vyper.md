# Vyper syntax highlighting

Use **vyper** as the language ID for Vyper. Supported aliases include vy.

~~~vyper
@external
@pure
def distance(s: uint256, t: uint256) -> uint256:
    return s * t
~~~

[Edit this example](https://hayasa.warenek.com/#lang=vyper) · [Compare with Shiki](https://hayasa.warenek.com/#lang=vyper&view=compare)

## Render Vyper in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/vyper'

const html = renderHtml({
  content: "@external\n@pure\ndef distance(s: uint256, t: uint256) -> uint256:\n    return s * t",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use vy as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
