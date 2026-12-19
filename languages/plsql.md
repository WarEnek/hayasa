# PL/SQL syntax highlighting

Use **plsql** as the language ID for PL/SQL.

~~~plsql
DECLARE
  speed NUMBER := 42;
BEGIN
  DBMS_OUTPUT.PUT_LINE(speed);
END;
/
~~~

[Edit this example](https://hayasa.warenek.com/#lang=plsql) · [Compare with Shiki](https://hayasa.warenek.com/#lang=plsql&view=compare)

## Render PL/SQL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/plsql'

const html = renderHtml({
  content: "DECLARE\n  speed NUMBER := 42;\nBEGIN\n  DBMS_OUTPUT.PUT_LINE(speed);\nEND;\n/",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use plsql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
