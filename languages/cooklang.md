# Cooklang syntax highlighting

Use **cooklang** as the language ID for Cooklang.

~~~cooklang
>> source: Kitchen
Mix @flour{200%g} in a #bowl{}.
Rest for ~{10%minutes}.
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cooklang)

## Render Cooklang in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cooklang'

const html = renderHtml({
  content: ">> source: Kitchen\nMix @flour{200%g} in a #bowl{}.\nRest for ~{10%minutes}.",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cooklang as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
