# Move syntax highlighting

Use **move** as the language ID for Move.

~~~move
module 0x1::flight {
    public fun distance(s: u64, t: u64): u64 { s * t }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=move) · [Compare with Shiki](https://hayasa.warenek.com/#lang=move&view=compare)

## Render Move in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/move'

const html = renderHtml({
  content: "module 0x1::flight {\n    public fun distance(s: u64, t: u64): u64 { s * t }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use move as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
