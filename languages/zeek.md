# Zeek syntax highlighting

Use **zeek** as the language ID for Zeek.

~~~zeek
event zeek_init() {
  print "Ready";
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=zeek)

## Render Zeek in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/zeek'

const html = renderHtml({
  content: "event zeek_init() {\n  print \"Ready\";\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use zeek as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
