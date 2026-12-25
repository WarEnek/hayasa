# LilyPond syntax highlighting

Use **lilypond** as the language ID for LilyPond. Supported aliases include ly.

~~~lilypond
\version "2.24.0"
\header { title = "Workshop" }
\paper { indent = 0 }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=lilypond)

## Render LilyPond in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/lilypond'

const html = renderHtml({
  content: "\\version \"2.24.0\"\n\\header { title = \"Workshop\" }\n\\paper { indent = 0 }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ly as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
