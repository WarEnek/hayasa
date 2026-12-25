# AutoHotkey syntax highlighting

Use **autohotkey** as the language ID for AutoHotkey. Supported aliases include ahk.

~~~autohotkey
F2:: {
  MsgBox "Ready"
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=autohotkey) · [Compare with Shiki](https://hayasa.warenek.com/#lang=autohotkey&view=compare)

## Render AutoHotkey in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/autohotkey'

const html = renderHtml({
  content: "F2:: {\n  MsgBox \"Ready\"\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ahk as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
