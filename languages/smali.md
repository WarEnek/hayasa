# Smali syntax highlighting

Use **smali** as the language ID for Smali.

~~~smali
.method public static run()V
    .locals 0
    return-void
.end method
~~~

[Edit this example](https://hayasa.warenek.com/#lang=smali)

## Render Smali in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/smali'

const html = renderHtml({
  content: ".method public static run()V\n    .locals 0\n    return-void\n.end method",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use smali as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
