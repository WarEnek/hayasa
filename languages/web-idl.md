# Web IDL syntax highlighting

Use **web-idl** as the language ID for Web IDL. Supported aliases include webidl.

~~~web-idl
interface Device {
  readonly attribute DOMString name;
  undefined reset();
};
~~~

[Edit this example](https://hayasa.warenek.com/#lang=web-idl)

## Render Web IDL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/web-idl'

const html = renderHtml({
  content: "interface Device {\n  readonly attribute DOMString name;\n  undefined reset();\n};",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use webidl as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
