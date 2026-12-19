# Astro syntax highlighting

Use **astro** as the language ID for Astro.

~~~astro
---
const { speed = 42 } = Astro.props
---
<p>Speed {speed}</p>
~~~

[Edit this example](https://hayasa.warenek.com/#lang=astro) · [Compare with Shiki](https://hayasa.warenek.com/#lang=astro&view=compare)

## Render Astro in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/astro'

const html = renderHtml({
  content: "---\nconst { speed = 42 } = Astro.props\n---\n<p>Speed {speed}</p>",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use astro as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
