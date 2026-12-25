# Liquidsoap syntax highlighting

Use **liquidsoap** as the language ID for Liquidsoap.

~~~liquidsoap
radio = fallback([live, playlist("tracks")])
output.icecast(%mp3, radio)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=liquidsoap)

## Render Liquidsoap in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/liquidsoap'

const html = renderHtml({
  content: "radio = fallback([live, playlist(\"tracks\")])\noutput.icecast(%mp3, radio)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use liquidsoap as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
