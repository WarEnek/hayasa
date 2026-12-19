# F# syntax highlighting

Use **fsharp** as the language ID for F#. Supported aliases include f#, fs.

~~~fsharp
let glide x y = sqrt (x*x + y*y)
printfn "%f" (glide 3.0 4.0)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=fsharp) · [Compare with Shiki](https://hayasa.warenek.com/#lang=fsharp&view=compare)

## Render F# in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/fsharp'

const html = renderHtml({
  content: "let glide x y = sqrt (x*x + y*y)\nprintfn \"%f\" (glide 3.0 4.0)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use f# as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
