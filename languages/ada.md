# Ada syntax highlighting

Use **ada** as the language ID for Ada.

~~~ada
with Ada.Text_IO; use Ada.Text_IO;
procedure Glide is
begin
   Put_Line ("Ready");
end Glide;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=ada) · [Compare with Shiki](https://hayasa.warenek.com/#lang=ada&view=compare)

## Render Ada in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/ada'

const html = renderHtml({
  content: "with Ada.Text_IO; use Ada.Text_IO;\nprocedure Glide is\nbegin\n   Put_Line (\"Ready\");\nend Glide;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ada as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
