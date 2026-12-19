# Logo syntax highlighting

Use **logo** as the language ID for Logo.

~~~logo
to square :size
  repeat 4 [forward :size right 90]
end
square 42
~~~

[Edit this example](https://hayasa.warenek.com/#lang=logo) · [Compare with Shiki](https://hayasa.warenek.com/#lang=logo&view=compare)

## Render Logo in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/logo'

const html = renderHtml({
  content: "to square :size\n  repeat 4 [forward :size right 90]\nend\nsquare 42",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use logo as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
