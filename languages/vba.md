# Visual Basic for Applications syntax highlighting

Use **vba** as the language ID for Visual Basic for Applications.

~~~vba
Sub Welcome()
  MsgBox ActiveSheet.Name
End Sub
~~~

[Edit this example](https://hayasa.warenek.com/#lang=vba)

## Render Visual Basic for Applications in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/vba'

const html = renderHtml({
  content: "Sub Welcome()\n  MsgBox ActiveSheet.Name\nEnd Sub",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use vba as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
