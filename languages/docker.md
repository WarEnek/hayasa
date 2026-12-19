# Dockerfile syntax highlighting

Use **docker** as the language ID for Dockerfile. Supported aliases include dockerfile.

~~~docker
FROM node:24-alpine
WORKDIR /app
COPY . .
CMD ["node", "index.js"]
~~~

[Edit this example](https://hayasa.warenek.com/#lang=docker) · [Compare with Shiki](https://hayasa.warenek.com/#lang=docker&view=compare)

## Render Dockerfile in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/docker'

const html = renderHtml({
  content: "FROM node:24-alpine\nWORKDIR /app\nCOPY . .\nCMD [\"node\", \"index.js\"]",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use dockerfile as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
