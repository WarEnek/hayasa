# Chapel syntax highlighting

Use **chapel** as the language ID for Chapel.

~~~chapel
config const n = 10;
forall i in 1..n do writeln(i);
~~~

[Edit this example](https://hayasa.warenek.com/#lang=chapel) · [Compare with Shiki](https://hayasa.warenek.com/#lang=chapel&view=compare)

## Render Chapel in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/chapel'

const html = renderHtml({
  content: "config const n = 10;\nforall i in 1..n do writeln(i);",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use chapel as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
