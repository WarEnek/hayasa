# Visual Basic syntax highlighting

Use **vb** as the language ID for Visual Basic. Supported aliases include cmd.

~~~vb
Module Flight
    Sub Main()
        Dim speed As Integer = 42
        Console.WriteLine(speed)
    End Sub
End Module
~~~

[Edit this example](https://hayasa.warenek.com/#lang=vb) · [Compare with Shiki](https://hayasa.warenek.com/#lang=vb&view=compare)

## Render Visual Basic in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/vb'

const html = renderHtml({
  content: "Module Flight\n    Sub Main()\n        Dim speed As Integer = 42\n        Console.WriteLine(speed)\n    End Sub\nEnd Module",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use cmd as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
