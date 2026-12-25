# AviSynth syntax highlighting

Use **avisynth** as the language ID for AviSynth.

~~~avisynth
AVISource("sample.avi")
Trim(0, 240)
Subtitle("Intro")
~~~

[Edit this example](https://hayasa.warenek.com/#lang=avisynth)

## Render AviSynth in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/avisynth'

const html = renderHtml({
  content: "AVISource(\"sample.avi\")\nTrim(0, 240)\nSubtitle(\"Intro\")",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use avisynth as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
