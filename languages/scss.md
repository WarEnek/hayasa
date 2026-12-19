# SCSS syntax highlighting

Use **scss** as the language ID for SCSS.

~~~scss
$sky: #5577fb;
.flight {
  color: $sky;
  &:hover { opacity: .8; }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=scss) · [Compare with Shiki](https://hayasa.warenek.com/#lang=scss&view=compare)

## Render SCSS in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/scss'

const html = renderHtml({
  content: "$sky: #5577fb;\n.flight {\n  color: $sky;\n  &:hover { opacity: .8; }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use scss as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
