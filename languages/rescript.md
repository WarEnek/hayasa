# ReScript syntax highlighting

Use **rescript** as the language ID for ReScript. Supported aliases include res.

~~~rescript
let label = value => switch value {
| Some(name) => name
| None => "Guest"
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=rescript) · [Compare with Shiki](https://hayasa.warenek.com/#lang=rescript&view=compare)

## Render ReScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/rescript'

const html = renderHtml({
  content: "let label = value => switch value {\n| Some(name) => name\n| None => \"Guest\"\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use res as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
