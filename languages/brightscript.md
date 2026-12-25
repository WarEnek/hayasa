# BrightScript syntax highlighting

Use **brightscript** as the language ID for BrightScript.

~~~brightscript
function twice(n as Integer) as Integer
  return n * 2
end function
~~~

[Edit this example](https://hayasa.warenek.com/#lang=brightscript)

## Render BrightScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/brightscript'

const html = renderHtml({
  content: "function twice(n as Integer) as Integer\n  return n * 2\nend function",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use brightscript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
