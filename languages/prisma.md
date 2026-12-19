# Prisma syntax highlighting

Use **prisma** as the language ID for Prisma.

~~~prisma
model Flight {
  id    Int @id @default(autoincrement())
  speed Int
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=prisma) · [Compare with Shiki](https://hayasa.warenek.com/#lang=prisma&view=compare)

## Render Prisma in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/prisma'

const html = renderHtml({
  content: "model Flight {\n  id    Int @id @default(autoincrement())\n  speed Int\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use prisma as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
