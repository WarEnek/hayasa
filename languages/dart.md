# Dart syntax highlighting

Use **dart** as the language ID for Dart.

~~~dart
void main() {
  final name = "Hayasa";
  print("Hello, $name!");
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=dart) · [Compare with Shiki](https://hayasa.warenek.com/#lang=dart&view=compare)

## Render Dart in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/dart'

const html = renderHtml({
  content: "void main() {\n  final name = \"Hayasa\";\n  print(\"Hello, $name!\");\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use dart as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
