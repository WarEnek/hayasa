# Cairo syntax highlighting

Use **cairo** as the language ID for Cairo.

~~~cairo
fn main() -> felt252 {
    let speed = 42;
    speed * 2
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cairo) · [Compare with Shiki](https://hayasa.warenek.com/#lang=cairo&view=compare)

## Render Cairo in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cairo'

const html = renderHtml({
  content: "fn main() -> felt252 {\n    let speed = 42;\n    speed * 2\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cairo as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
