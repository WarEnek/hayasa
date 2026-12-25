# MAXScript syntax highlighting

Use **maxscript** as the language ID for MAXScript.

~~~maxscript
rollout demo "Preview" (
  button ok "Apply"
  on ok pressed do print "Ready"
)
~~~

[Edit this example](https://hayasa.warenek.com/#lang=maxscript)

## Render MAXScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/maxscript'

const html = renderHtml({
  content: "rollout demo \"Preview\" (\n  button ok \"Apply\"\n  on ok pressed do print \"Ready\"\n)",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use maxscript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
