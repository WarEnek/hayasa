# NSIS syntax highlighting

Use **nsis** as the language ID for NSIS.

~~~nsis
Name "Demo"
OutFile "demo.exe"
Section
  DetailPrint "Ready"
SectionEnd
~~~

[Edit this example](https://hayasa.warenek.com/#lang=nsis) · [Compare with Shiki](https://hayasa.warenek.com/#lang=nsis&view=compare)

## Render NSIS in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/nsis'

const html = renderHtml({
  content: "Name \"Demo\"\nOutFile \"demo.exe\"\nSection\n  DetailPrint \"Ready\"\nSectionEnd",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use nsis as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
