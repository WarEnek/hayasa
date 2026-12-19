# CoffeeScript syntax highlighting

Use **coffee** as the language ID for CoffeeScript. Supported aliases include coffeescript.

~~~coffee
glide = (x, y) -> Math.sqrt x*x + y*y
console.log glide 3, 4
~~~

[Edit this example](https://hayasa.warenek.com/#lang=coffee) · [Compare with Shiki](https://hayasa.warenek.com/#lang=coffee&view=compare)

## Render CoffeeScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/coffee'

const html = renderHtml({
  content: "glide = (x, y) -> Math.sqrt x*x + y*y\nconsole.log glide 3, 4",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use coffeescript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
