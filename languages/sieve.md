# Sieve syntax highlighting

Use **sieve** as the language ID for Sieve.

~~~sieve
require ["fileinto"];
if header :contains "Subject" "Report" {
  fileinto "Reports";
}
~~~

[Edit this example](https://hayasa.warenek.com/#lang=sieve)

## Render Sieve in JavaScript

~~~sh
npm install @warenek/hayasa
~~~

~~~js
import { renderHtml } from '@warenek/hayasa/languages/sieve'

const html = renderHtml({
  content: "require [\"fileinto\"];\nif header :contains \"Subject\" \"Report\" {\n  fileinto \"Reports\";\n}",
  theme: 'dark'
})
console.log(html)
~~~

## Markdown fences

Use sieve as the opening fence label. For documents with mixed languages, [resolve the label dynamically](https://hayasa.warenek.com/integrations/markdown.md).

[All languages](https://hayasa.warenek.com/languages.md) · [API guide](https://hayasa.warenek.com/api.md)
