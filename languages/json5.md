# JSON5 syntax highlighting

Use **json5** as the language ID for JSON5.

~~~json5
{
  // Flight settings
  speed: 42,
  name: 'Glide',
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=json5) · [Compare with Shiki](https://hayasa.warenek.com/#lang=json5&view=compare)

## Render JSON5 in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/json5'

const html = renderHtml({
  content: "{\n  // Flight settings\n  speed: 42,\n  name: 'Glide',\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use json5 as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
