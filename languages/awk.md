# AWK syntax highlighting

Use **awk** as the language ID for AWK.

~~~awk
BEGIN { total = 0 }
{ total += $2 }
END { print "Total", total }
~~~

[Edit this example](https://hayasa.warenek.com/#lang=awk) · [Compare with Shiki](https://hayasa.warenek.com/#lang=awk&view=compare)

## Render AWK in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/awk'

const html = renderHtml({
  content: "BEGIN { total = 0 }\n{ total += $2 }\nEND { print \"Total\", total }",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use awk as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
