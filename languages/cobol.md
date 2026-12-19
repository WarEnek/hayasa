# COBOL syntax highlighting

Use **cobol** as the language ID for COBOL.

~~~cobol
       IDENTIFICATION DIVISION.
       PROGRAM-ID. GLIDE.
       PROCEDURE DIVISION.
           DISPLAY "Ready".
           STOP RUN.
~~~

[Edit this example](https://hayasa.warenek.com/#lang=cobol) · [Compare with Shiki](https://hayasa.warenek.com/#lang=cobol&view=compare)

## Render COBOL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/cobol'

const html = renderHtml({
  content: "       IDENTIFICATION DIVISION.\n       PROGRAM-ID. GLIDE.\n       PROCEDURE DIVISION.\n           DISPLAY \"Ready\".\n           STOP RUN.",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cobol as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
