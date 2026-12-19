# Less syntax highlighting

Use **less** as the language ID for Less.

~~~less
@sky: #5577fb;
.flight {
  color: @sky;
  &:hover { color: darken(@sky, 10%); }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=less) · [Compare with Shiki](https://hayasa.warenek.com/#lang=less&view=compare)

## Render Less in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/less'

const html = renderHtml({
  content: "@sky: #5577fb;\n.flight {\n  color: @sky;\n  &:hover { color: darken(@sky, 10%); }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use less as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
