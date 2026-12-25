# Varnish Configuration Language syntax highlighting

Use **vcl** as the language ID for Varnish Configuration Language.

~~~vcl
vcl 4.1;
backend default { .host = "localhost"; }
sub vcl_recv { return (hash); }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=vcl)

## Render Varnish Configuration Language in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/vcl'

const html = renderHtml({
  content: "vcl 4.1;\nbackend default { .host = \"localhost\"; }\nsub vcl_recv { return (hash); }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use vcl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
