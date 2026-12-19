# AsciiDoc syntax highlighting

Use **asciidoc** as the language ID for AsciiDoc. Supported aliases include adoc.

~~~asciidoc
= Flights

== Checklist

* Inspect the *wings*
* Check wind speed
~~~

[Edit this example](https://hayasa.warenek.com/#lang=asciidoc) · [Compare with Shiki](https://hayasa.warenek.com/#lang=asciidoc&view=compare)

## Render AsciiDoc in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/asciidoc'

const html = renderHtml({
  content: "= Flights\n\n== Checklist\n\n* Inspect the *wings*\n* Check wind speed",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use adoc as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
