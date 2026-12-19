# TalonScript syntax highlighting

Use **talonscript** as the language ID for TalonScript. Supported aliases include talon.

~~~talonscript
app: flight
-
launch flight: key(ctrl-enter)
land flight: key(escape)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=talonscript) · [Compare with Shiki](https://hayasa.warenek.com/#lang=talonscript&view=compare)

## Render TalonScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/talonscript'

const html = renderHtml({
  content: "app: flight\n-\nlaunch flight: key(ctrl-enter)\nland flight: key(escape)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use talon as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
