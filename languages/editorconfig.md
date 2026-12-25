# EditorConfig syntax highlighting

Use **editorconfig** as the language ID for EditorConfig.

~~~editorconfig
root = true
[*.js]
indent_style = space
indent_size = 2
~~~

[Edit this example](https://hayasa.warenek.com/#lang=editorconfig)

## Render EditorConfig in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/editorconfig'

const html = renderHtml({
  content: "root = true\n[*.js]\nindent_style = space\nindent_size = 2",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use editorconfig as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
