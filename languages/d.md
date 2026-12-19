# D syntax highlighting

Use **d** as the language ID for D.

~~~d
import std.stdio;
void main() {
    immutable speed = 42;
    writeln(speed);
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=d) · [Compare with Shiki](https://hayasa.warenek.com/#lang=d&view=compare)

## Render D in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/d'

const html = renderHtml({
  content: "import std.stdio;\nvoid main() {\n    immutable speed = 42;\n    writeln(speed);\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use d as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
