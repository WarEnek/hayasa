# ChaiScript syntax highlighting

Use **chaiscript** as the language ID for ChaiScript.

~~~chaiscript
def twice(x) { return x * 2; }
print(twice(21));
~~~

[Edit this example](https://hayasa.warenek.com/#lang=chaiscript)

## Render ChaiScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/chaiscript'

const html = renderHtml({
  content: "def twice(x) { return x * 2; }\nprint(twice(21));",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use chaiscript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
