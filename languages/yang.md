# YANG syntax highlighting

Use **yang** as the language ID for YANG.

~~~yang
module sensor {
  namespace "urn:sensor";
  prefix s;
  leaf value { type uint32; }
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=yang)

## Render YANG in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/yang'

const html = renderHtml({
  content: "module sensor {\n  namespace \"urn:sensor\";\n  prefix s;\n  leaf value { type uint32; }\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use yang as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
