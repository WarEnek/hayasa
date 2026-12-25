# Futhark syntax highlighting

Use **futhark** as the language ID for Futhark.

~~~futhark
entry double (xs: []i32) = map (\x -> x * 2) xs
~~~

[Edit this example](https://hayasa.warenek.com/#lang=futhark)

## Render Futhark in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/futhark'

const html = renderHtml({
  content: "entry double (xs: []i32) = map (\\x -> x * 2) xs",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use futhark as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
