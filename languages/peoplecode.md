# PeopleCode syntax highlighting

Use **peoplecode** as the language ID for PeopleCode.

~~~peoplecode
Local number &Total;
&Total = 40 + 2;
~~~

[Edit this example](https://hayasa.warenek.com/#lang=peoplecode)

## Render PeopleCode in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/peoplecode'

const html = renderHtml({
  content: "Local number &Total;\n&Total = 40 + 2;",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use peoplecode as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
