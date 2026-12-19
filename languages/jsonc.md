# JSON with Comments syntax highlighting

Use **jsonc** as the language ID for JSON with Comments.

~~~jsonc
{
  // Flight settings
  "speed": 42
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=jsonc) · [Compare with Shiki](https://hayasa.warenek.com/#lang=jsonc&view=compare)

## Render JSON with Comments in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/jsonc'

const html = renderHtml({
  content: "{\n  // Flight settings\n  \"speed\": 42\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use jsonc as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
