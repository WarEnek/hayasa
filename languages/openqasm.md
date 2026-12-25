# OpenQASM syntax highlighting

Use **openqasm** as the language ID for OpenQASM. Supported aliases include qasm.

~~~openqasm
OPENQASM 3.0;
qubit q;
bit result = measure q;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=openqasm)

## Render OpenQASM in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/openqasm'

const html = renderHtml({
  content: "OPENQASM 3.0;\nqubit q;\nbit result = measure q;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use qasm as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
