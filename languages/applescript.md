# AppleScript syntax highlighting

Use **applescript** as the language ID for AppleScript.

~~~applescript
set speed to 42
display dialog "Speed " & speed
~~~

[Edit this example](https://hayasa.warenek.com/#lang=applescript) · [Compare with Shiki](https://hayasa.warenek.com/#lang=applescript&view=compare)

## Render AppleScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/applescript'

const html = renderHtml({
  content: "set speed to 42\ndisplay dialog \"Speed \" & speed",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use applescript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
