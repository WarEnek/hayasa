# XQuery syntax highlighting

Use **xquery** as the language ID for XQuery.

~~~xquery
for $book in /library/book
order by $book/title
return $book/title
~~~

[Edit this example](https://hayasa.warenek.com/#lang=xquery)

## Render XQuery in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/xquery'

const html = renderHtml({
  content: "for $book in /library/book\norder by $book/title\nreturn $book/title",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use xquery as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
