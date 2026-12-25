# AL syntax highlighting

Use **al** as the language ID for AL.

~~~al
codeunit 50100 Welcome {
  trigger OnRun() begin Message('Hello'); end;
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=al) · [Compare with Shiki](https://hayasa.warenek.com/#lang=al&view=compare)

## Render AL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/al'

const html = renderHtml({
  content: "codeunit 50100 Welcome {\n  trigger OnRun() begin Message('Hello'); end;\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use al as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
