# JSSM syntax highlighting

Use **jssm** as the language ID for JSSM. Supported aliases include fsl.

~~~jssm
Ready 'launch' -> Flying;
Flying 'land' -> Ready;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=jssm) · [Compare with Shiki](https://hayasa.warenek.com/#lang=jssm&view=compare)

## Render JSSM in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/jssm'

const html = renderHtml({
  content: "Ready 'launch' -> Flying;\nFlying 'land' -> Ready;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use fsl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
