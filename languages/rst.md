# reStructuredText syntax highlighting

Use **rst** as the language ID for reStructuredText.

~~~rst
Flight log
==========

* Speed: **42**
* Status: ready
~~~

[Edit this example](https://hayasa.warenek.com/#lang=rst) · [Compare with Shiki](https://hayasa.warenek.com/#lang=rst&view=compare)

## Render reStructuredText in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/rst'

const html = renderHtml({
  content: "Flight log\n==========\n\n* Speed: **42**\n* Status: ready",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use rst as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
