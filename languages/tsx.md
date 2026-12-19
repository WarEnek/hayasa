# TSX syntax highlighting

Use **tsx** as the language ID for TSX.

~~~tsx
type Props = { name: string }

export function Flight({ name }: Props) {
  return <h1>Hello, {name}!</h1>
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=tsx) · [Compare with Shiki](https://hayasa.warenek.com/#lang=tsx&view=compare)

## Render TSX in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/tsx'

const html = renderHtml({
  content: "type Props = { name: string }\n\nexport function Flight({ name }: Props) {\n  return <h1>Hello, {name}!</h1>\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use tsx as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
