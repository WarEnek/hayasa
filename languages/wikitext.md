# Wikitext syntax highlighting

Use **wikitext** as the language ID for Wikitext. Supported aliases include mediawiki, wiki.

~~~wikitext
== Flight log ==
* '''Speed''' 42
* [[Gliding|Flight mode]]
~~~

[Edit this example](https://hayasa.warenek.com/#lang=wikitext) · [Compare with Shiki](https://hayasa.warenek.com/#lang=wikitext&view=compare)

## Render Wikitext in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/wikitext'

const html = renderHtml({
  content: "== Flight log ==\n* '''Speed''' 42\n* [[Gliding|Flight mode]]",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use mediawiki as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
