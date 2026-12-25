# PureBasic syntax highlighting

Use **purebasic** as the language ID for PureBasic.

~~~purebasic
Procedure.i Square(n.i)
  ProcedureReturn n * n
EndProcedure
~~~

[Edit this example](https://hayasa.warenek.com/#lang=purebasic)

## Render PureBasic in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/purebasic'

const html = renderHtml({
  content: "Procedure.i Square(n.i)\n  ProcedureReturn n * n\nEndProcedure",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use purebasic as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
