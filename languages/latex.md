# LaTeX syntax highlighting

Use **latex** as the language ID for LaTeX.

~~~latex
\documentclass{article}
\begin{document}
Distance $d = \sqrt{x^2 + y^2}$.
\end{document}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=latex) · [Compare with Shiki](https://hayasa.warenek.com/#lang=latex&view=compare)

## Render LaTeX in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/latex'

const html = renderHtml({
  content: "\\documentclass{article}\n\\begin{document}\nDistance $d = \\sqrt{x^2 + y^2}$.\n\\end{document}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use latex as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
