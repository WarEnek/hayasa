# TeX syntax highlighting

Use **tex** as the language ID for TeX.

~~~tex
\def\speed{42}
Distance $d = \speed \times t$.
\bye
~~~

[Edit this example](https://hayasa.warenek.com/#lang=tex) · [Compare with Shiki](https://hayasa.warenek.com/#lang=tex&view=compare)

## Render TeX in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/tex'

const html = renderHtml({
  content: "\\def\\speed{42}\nDistance $d = \\speed \\times t$.\n\\bye",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use tex as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
