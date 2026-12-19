# Markdown syntax highlighting

Use **markdown** as the language ID for Markdown. Supported aliases include md.

~~~markdown
# Hayasa

Highlight **code** as it arrives.

- [Usage](https://github.com/WarEnek/hayasa)
- Examples
~~~

[Edit this example](https://hayasa.warenek.com/#lang=markdown) · [Compare with Shiki](https://hayasa.warenek.com/#lang=markdown&view=compare)

## Render Markdown in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/markdown'

const html = renderHtml({
  content: "# Hayasa\n\nHighlight **code** as it arrives.\n\n- [Usage](https://github.com/WarEnek/hayasa)\n- Examples",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use md as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
