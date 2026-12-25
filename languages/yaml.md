# YAML syntax highlighting

Use **yaml** as the language ID for YAML. Supported aliases include yml.

~~~yaml
name: Hayasa
languages: 320
features:
  - HTML
  - tokens
  - streaming
~~~

[Edit this example](https://hayasa.warenek.com/#lang=yaml) · [Compare with Shiki](https://hayasa.warenek.com/#lang=yaml&view=compare)

## Render YAML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/yaml'

const html = renderHtml({
  content: "name: Hayasa\nlanguages: 320\nfeatures:\n  - HTML\n  - tokens\n  - streaming",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use yml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
