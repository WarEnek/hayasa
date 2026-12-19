# Pascal syntax highlighting

Use **pascal** as the language ID for Pascal.

~~~pascal
program Flight;
const Speed = 42;
begin
  WriteLn(Speed);
end.
~~~

[Edit this example](https://hayasa.warenek.com/#lang=pascal) · [Compare with Shiki](https://hayasa.warenek.com/#lang=pascal&view=compare)

## Render Pascal in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/pascal'

const html = renderHtml({
  content: "program Flight;\nconst Speed = 42;\nbegin\n  WriteLn(Speed);\nend.",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use pascal as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
