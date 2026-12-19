# Lean 4 syntax highlighting

Use **lean** as the language ID for Lean 4. Supported aliases include lean4.

~~~lean
def distance (s t : Nat) : Nat := s * t
#eval distance 6 7
~~~

[Edit this example](https://hayasa.warenek.com/#lang=lean) · [Compare with Shiki](https://hayasa.warenek.com/#lang=lean&view=compare)

## Render Lean 4 in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/lean'

const html = renderHtml({
  content: "def distance (s t : Nat) : Nat := s * t\n#eval distance 6 7",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use lean4 as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
