# CSS syntax highlighting

Use **css** as the language ID for CSS.

~~~css
.squirrel {
  --speed: 420ms;
  transition: transform var(--speed);
}

.squirrel:hover {
  transform: translateX(12px);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=css) · [Compare with Shiki](https://hayasa.warenek.com/#lang=css&view=compare)

## Render CSS in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/css'

const html = renderHtml({
  content: ".squirrel {\n  --speed: 420ms;\n  transition: transform var(--speed);\n}\n\n.squirrel:hover {\n  transform: translateX(12px);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use css as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
