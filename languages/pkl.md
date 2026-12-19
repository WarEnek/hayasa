# Pkl syntax highlighting

Use **pkl** as the language ID for Pkl.

~~~pkl
class Flight {
  speed: Int
}
glide = new Flight { speed = 42 }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=pkl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=pkl&view=compare)

## Render Pkl in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/pkl'

const html = renderHtml({
  content: "class Flight {\n  speed: Int\n}\nglide = new Flight { speed = 42 }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use pkl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
