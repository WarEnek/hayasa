# Crystal syntax highlighting

Use **crystal** as the language ID for Crystal.

~~~crystal
def glide(x : Int32, y : Int32)
  Math.sqrt(x*x + y*y)
end
puts glide(3, 4)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=crystal) · [Compare with Shiki](https://hayasa.warenek.com/#lang=crystal&view=compare)

## Render Crystal in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/crystal'

const html = renderHtml({
  content: "def glide(x : Int32, y : Int32)\n  Math.sqrt(x*x + y*y)\nend\nputs glide(3, 4)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use crystal as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
