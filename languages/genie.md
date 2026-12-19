# Genie syntax highlighting

Use **genie** as the language ID for Genie.

~~~genie
init
    speed:int = 42
    print "Speed %d", speed
~~~

[Edit this example](https://hayasa.warenek.com/#lang=genie) · [Compare with Shiki](https://hayasa.warenek.com/#lang=genie&view=compare)

## Render Genie in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/genie'

const html = renderHtml({
  content: "init\n    speed:int = 42\n    print \"Speed %d\", speed",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use genie as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
