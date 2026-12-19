# Haxe syntax highlighting

Use **haxe** as the language ID for Haxe.

~~~haxe
class Flight {
  static function main() {
    trace(Math.sqrt(9 + 16));
  }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=haxe) · [Compare with Shiki](https://hayasa.warenek.com/#lang=haxe&view=compare)

## Render Haxe in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/haxe'

const html = renderHtml({
  content: "class Flight {\n  static function main() {\n    trace(Math.sqrt(9 + 16));\n  }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use haxe as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
