# Sass syntax highlighting

Use **sass** as the language ID for Sass.

~~~sass
$sky: #5577fb
.flight
  color: $sky
  &:hover
    opacity: .8
~~~

[Edit this example](https://hayasa.warenek.com/#lang=sass) · [Compare with Shiki](https://hayasa.warenek.com/#lang=sass&view=compare)

## Render Sass in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/sass'

const html = renderHtml({
  content: "$sky: #5577fb\n.flight\n  color: $sky\n  &:hover\n    opacity: .8",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use sass as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
