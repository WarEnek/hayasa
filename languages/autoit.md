# AutoIt syntax highlighting

Use **autoit** as the language ID for AutoIt.

~~~autoit
Func DoubleIt($n)
  Return $n * 2
EndFunc
~~~

[Edit this example](https://hayasa.warenek.com/#lang=autoit)

## Render AutoIt in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/autoit'

const html = renderHtml({
  content: "Func DoubleIt($n)\n  Return $n * 2\nEndFunc",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use autoit as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
