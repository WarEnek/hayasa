# BibTeX syntax highlighting

Use **bibtex** as the language ID for BibTeX.

~~~bibtex
@book{flight,
  author = {Alex Lee},
  title = {Flight Notes},
  year = {2025}
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=bibtex) · [Compare with Shiki](https://hayasa.warenek.com/#lang=bibtex&view=compare)

## Render BibTeX in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/bibtex'

const html = renderHtml({
  content: "@book{flight,\n  author = {Alex Lee},\n  title = {Flight Notes},\n  year = {2025}\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use bibtex as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
