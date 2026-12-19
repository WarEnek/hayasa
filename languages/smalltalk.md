# Smalltalk syntax highlighting

Use **smalltalk** as the language ID for Smalltalk.

~~~smalltalk
| speed |
speed := 42.
Transcript show: speed printString.
~~~

[Edit this example](https://hayasa.warenek.com/#lang=smalltalk) · [Compare with Shiki](https://hayasa.warenek.com/#lang=smalltalk&view=compare)

## Render Smalltalk in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/smalltalk'

const html = renderHtml({
  content: "| speed |\nspeed := 42.\nTranscript show: speed printString.",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use smalltalk as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
