# Julia syntax highlighting

Use **julia** as the language ID for Julia. Supported aliases include jl.

~~~julia
glide(x, y) = sqrt(x^2 + y^2)
println(glide(3, 4))
~~~

[Edit this example](https://hayasa.warenek.com/#lang=julia) · [Compare with Shiki](https://hayasa.warenek.com/#lang=julia&view=compare)

## Render Julia in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/julia'

const html = renderHtml({
  content: "glide(x, y) = sqrt(x^2 + y^2)\nprintln(glide(3, 4))",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use jl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
