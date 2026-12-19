# ZenScript syntax highlighting

Use **zenscript** as the language ID for ZenScript.

~~~zenscript
val speeds as int[] = [21, 42];
for speed in speeds {
    print(speed as string);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=zenscript) · [Compare with Shiki](https://hayasa.warenek.com/#lang=zenscript&view=compare)

## Render ZenScript in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/zenscript'

const html = renderHtml({
  content: "val speeds as int[] = [21, 42];\nfor speed in speeds {\n    print(speed as string);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use zenscript as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
