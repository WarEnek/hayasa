# JSX syntax highlighting

Use **jsx** as the language ID for JSX.

~~~jsx
export function Flight({ name }) {
  return <h1>Hello, {name}!</h1>
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=jsx) · [Compare with Shiki](https://hayasa.warenek.com/#lang=jsx&view=compare)

## Render JSX in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/jsx'

const html = renderHtml({
  content: "export function Flight({ name }) {\n  return <h1>Hello, {name}!</h1>\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use jsx as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
