# MDC syntax highlighting

Use **mdc** as the language ID for MDC.

~~~mdc
# Flight log

::flight{speed="42"}
Ready to glide
::
~~~

[Edit this example](https://hayasa.warenek.com/#lang=mdc) · [Compare with Shiki](https://hayasa.warenek.com/#lang=mdc&view=compare)

## Render MDC in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/mdc'

const html = renderHtml({
  content: "# Flight log\n\n::flight{speed=\"42\"}\nReady to glide\n::",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use mdc as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
