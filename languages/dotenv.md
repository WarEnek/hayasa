# dotEnv syntax highlighting

Use **dotenv** as the language ID for dotEnv.

~~~dotenv
# Local settings
FLIGHT_NAME="Glide"
MAX_SPEED=42
~~~

[Edit this example](https://hayasa.warenek.com/#lang=dotenv) · [Compare with Shiki](https://hayasa.warenek.com/#lang=dotenv&view=compare)

## Render dotEnv in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/dotenv'

const html = renderHtml({
  content: "# Local settings\nFLIGHT_NAME=\"Glide\"\nMAX_SPEED=42",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use dotenv as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
