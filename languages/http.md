# HTTP syntax highlighting

Use **http** as the language ID for HTTP.

~~~http
GET /flights/42 HTTP/1.1
Host: example.org
Accept: application/json
~~~

[Edit this example](https://hayasa.warenek.com/#lang=http) · [Compare with Shiki](https://hayasa.warenek.com/#lang=http&view=compare)

## Render HTTP in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/http'

const html = renderHtml({
  content: "GET /flights/42 HTTP/1.1\nHost: example.org\nAccept: application/json",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use http as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
