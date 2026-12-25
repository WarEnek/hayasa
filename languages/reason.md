# Reason syntax highlighting

Use **reason** as the language ID for Reason.

~~~reason
let sign = n => switch (n) {
  | 0 => "zero"
  | _ => "nonzero"
};
~~~

[Edit this example](https://hayasa.warenek.com/#lang=reason)

## Render Reason in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/reason'

const html = renderHtml({
  content: "let sign = n => switch (n) {\n  | 0 => \"zero\"\n  | _ => \"nonzero\"\n};",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use reason as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
