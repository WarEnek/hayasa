# PostCSS syntax highlighting

Use **postcss** as the language ID for PostCSS.

~~~postcss
:root { --sky: #5577fb; }
.flight {
  color: var(--sky);
  &:hover { opacity: .8; }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=postcss) · [Compare with Shiki](https://hayasa.warenek.com/#lang=postcss&view=compare)

## Render PostCSS in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/postcss'

const html = renderHtml({
  content: ":root { --sky: #5577fb; }\n.flight {\n  color: var(--sky);\n  &:hover { opacity: .8; }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use postcss as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
