# KDL syntax highlighting

Use **kdl** as the language ID for KDL.

~~~kdl
flight "Glide" speed=42 {
    pilot "Hazel"
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=kdl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=kdl&view=compare)

## Render KDL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/kdl'

const html = renderHtml({
  content: "flight \"Glide\" speed=42 {\n    pilot \"Hazel\"\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use kdl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
