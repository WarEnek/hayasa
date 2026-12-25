# Standard ML syntax highlighting

Use **sml** as the language ID for Standard ML. Supported aliases include standard-ml.

~~~sml
datatype color = Red | Green | Blue
fun bright Red = true | bright _ = false
~~~

[Edit this example](https://hayasa.warenek.com/#lang=sml)

## Render Standard ML in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/sml'

const html = renderHtml({
  content: "datatype color = Red | Green | Blue\nfun bright Red = true | bright _ = false",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use standard-ml as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
