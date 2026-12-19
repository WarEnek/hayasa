# MoonBit syntax highlighting

Use **moonbit** as the language ID for MoonBit. Supported aliases include mbt, mbti.

~~~moonbit
fn main {
  let speed = 42
  println(speed)
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=moonbit) · [Compare with Shiki](https://hayasa.warenek.com/#lang=moonbit&view=compare)

## Render MoonBit in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/moonbit'

const html = renderHtml({
  content: "fn main {\n  let speed = 42\n  println(speed)\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use mbt as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
