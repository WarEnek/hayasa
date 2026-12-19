# OCaml syntax highlighting

Use **ocaml** as the language ID for OCaml.

~~~ocaml
let distance x y = sqrt (x *. x +. y *. y)
let () = print_float (distance 3. 4.)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ocaml) · [Compare with Shiki](https://hayasa.warenek.com/#lang=ocaml&view=compare)

## Render OCaml in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ocaml'

const html = renderHtml({
  content: "let distance x y = sqrt (x *. x +. y *. y)\nlet () = print_float (distance 3. 4.)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ocaml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
