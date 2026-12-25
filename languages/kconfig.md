# Kconfig syntax highlighting

Use **kconfig** as the language ID for Kconfig.

~~~kconfig
config DEMO
    tristate "Demo module"
    default y
~~~

[Edit this example](https://hayasa.warenek.com/#lang=kconfig)

## Render Kconfig in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/kconfig'

const html = renderHtml({
  content: "config DEMO\n    tristate \"Demo module\"\n    default y",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use kconfig as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
