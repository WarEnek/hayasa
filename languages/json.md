# JSON syntax highlighting

Use **json** as the language ID for JSON.

~~~json
{
  "name": "Hayasa",
  "languages": 235,
  "dependencies": [],
  "ready": true
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=json) · [Compare with Shiki](https://hayasa.warenek.com/#lang=json&view=compare)

## Render JSON in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/json'

const html = renderHtml({
  content: "{\n  \"name\": \"Hayasa\",\n  \"languages\": 235,\n  \"dependencies\": [],\n  \"ready\": true\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use json as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
