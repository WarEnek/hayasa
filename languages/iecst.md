# IEC Structured Text syntax highlighting

Use **iecst** as the language ID for IEC Structured Text. Supported aliases include st.

~~~iecst
PROGRAM Counter
VAR n : INT; END_VAR
n := n + 1;
END_PROGRAM
~~~

[Edit this example](https://hayasa.warenek.com/#lang=iecst)

## Render IEC Structured Text in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/iecst'

const html = renderHtml({
  content: "PROGRAM Counter\nVAR n : INT; END_VAR\nn := n + 1;\nEND_PROGRAM",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use st as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
