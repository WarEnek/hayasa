# CodeQL syntax highlighting

Use **codeql** as the language ID for CodeQL. Supported aliases include ql.

~~~codeql
import javascript
from Function f
where f.getName() = "glide"
select f, "Flight function"
~~~

[Edit this example](https://hayasa.warenek.com/#lang=codeql) · [Compare with Shiki](https://hayasa.warenek.com/#lang=codeql&view=compare)

## Render CodeQL in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/codeql'

const html = renderHtml({
  content: "import javascript\nfrom Function f\nwhere f.getName() = \"glide\"\nselect f, \"Flight function\"",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use ql as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
