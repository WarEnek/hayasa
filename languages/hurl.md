# Hurl syntax highlighting

Use **hurl** as the language ID for Hurl.

~~~hurl
GET https://example.org/flights/42
HTTP 200
[Asserts]
jsonpath "$.speed" == 42
~~~

[Edit this example](https://hayasa.warenek.com/#lang=hurl) · [Compare with Shiki](https://hayasa.warenek.com/#lang=hurl&view=compare)

## Render Hurl in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/hurl'

const html = renderHtml({
  content: "GET https://example.org/flights/42\nHTTP 200\n[Asserts]\njsonpath \"$.speed\" == 42",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use hurl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
