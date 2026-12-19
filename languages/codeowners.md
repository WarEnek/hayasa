# CODEOWNERS syntax highlighting

Use **codeowners** as the language ID for CODEOWNERS.

~~~codeowners
# Flight controls
/src/flight/ @pilots
*.md @writers
~~~

[Edit this example](https://hayasa.warenek.com/#lang=codeowners) · [Compare with Shiki](https://hayasa.warenek.com/#lang=codeowners&view=compare)

## Render CODEOWNERS in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/codeowners'

const html = renderHtml({
  content: "# Flight controls\n/src/flight/ @pilots\n*.md @writers",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use codeowners as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
