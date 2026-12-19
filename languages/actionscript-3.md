# ActionScript syntax highlighting

Use **actionscript-3** as the language ID for ActionScript.

~~~actionscript-3
var speed:Number = 42;
trace("Glide", speed);
~~~

[Edit this example](https://hayasa.warenek.com/#lang=actionscript-3) · [Compare with Shiki](https://hayasa.warenek.com/#lang=actionscript-3&view=compare)

## Render ActionScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/actionscript-3'

const html = renderHtml({
  content: "var speed:Number = 42;\ntrace(\"Glide\", speed);",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use actionscript-3 as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
