# MDX syntax highlighting

Use **mdx** as the language ID for MDX.

~~~mdx
export const speed = 42

# Flight log

<Flight speed={speed} />
~~~

[Edit this example](https://hayasa.warenek.com/#lang=mdx) · [Compare with Shiki](https://hayasa.warenek.com/#lang=mdx&view=compare)

## Render MDX in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/mdx'

const html = renderHtml({
  content: "export const speed = 42\n\n# Flight log\n\n<Flight speed={speed} />",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use mdx as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
