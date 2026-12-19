# V syntax highlighting

Use **v** as the language ID for V.

~~~v
fn main() {
    speed := 42
    println(speed)
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=v) · [Compare with Shiki](https://hayasa.warenek.com/#lang=v&view=compare)

## Render V in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/v'

const html = renderHtml({
  content: "fn main() {\n    speed := 42\n    println(speed)\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use v as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
