# Gettext PO syntax highlighting

Use **po** as the language ID for Gettext PO. Supported aliases include pot, potx.

~~~po
#. Flight status
msgid "Ready to glide"
msgstr "Prêt à planer"
~~~

[Edit this example](https://hayasa.warenek.com/#lang=po) · [Compare with Shiki](https://hayasa.warenek.com/#lang=po&view=compare)

## Render Gettext PO in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/po'

const html = renderHtml({
  content: "#. Flight status\nmsgid \"Ready to glide\"\nmsgstr \"Prêt à planer\"",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use pot as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
